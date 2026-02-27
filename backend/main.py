import os
import tempfile
import sqlite3
import json
import io
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
from langchain_google_genai import ChatGoogleGenerativeAI

# ── App Setup ──────────────────────────────────────────────
app = FastAPI(title="DataIntel AI", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from dotenv import load_dotenv
load_dotenv()
# GOOGLE_API_KEY is loaded from backend/.env


# ── Helper: Extract SQLite Schema ──────────────────────────
def get_schema(db_path, table_name="dataset"):
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    cursor.execute(f"PRAGMA table_info({table_name})")
    columns = cursor.fetchall()
    schema = [{"name": col[1], "type": col[2]} for col in columns]
    cursor.execute(f"SELECT * FROM {table_name} LIMIT 3")
    sample_rows = cursor.fetchall()
    col_names = [desc[0] for desc in cursor.description]
    conn.close()
    return schema, col_names, sample_rows


# ── Helper: Generate SQL ──────────────────────────────────
def generate_sql(schema, col_names, sample_rows, user_query):
    llm = ChatGoogleGenerativeAI(model="gemini-2.5-flash", temperature=0)
    schema_str = "\n".join([f"  - {c['name']} ({c['type']})" for c in schema])
    sample_str = ""
    for row in sample_rows:
        row_dict = dict(zip(col_names, row))
        sample_str += f"  {row_dict}\n"

    prompt = f"""You are an expert SQL developer. Write a SQLite SELECT query to answer:

TABLE: dataset
COLUMNS:
{schema_str}

SAMPLE ROWS:
{sample_str}

QUESTION: {user_query}

RULES: Return ONLY raw SQL. No markdown/explanation. SELECT only. Table is "dataset". Use SQLite syntax. Round to 2 decimals.

SQL:"""
    response = llm.invoke(prompt)
    sql = response.content.strip()
    if sql.startswith("```"):
        sql = sql.split("\n", 1)[1]
        if sql.endswith("```"):
            sql = sql[:-3]
        sql = sql.strip()
    return sql.rstrip(";")


# ── Helper: Generate Answer + Chart ───────────────────────
def generate_final_response(user_query, sql_query, query_results, col_names):
    llm = ChatGoogleGenerativeAI(model="gemini-2.5-flash", temperature=0)
    results_str = f"Columns: {col_names}\n"
    for row in query_results[:50]:
        results_str += f"  {list(row)}\n"

    prompt = f"""Return ONLY a valid JSON object (no markdown, no code blocks):

{{
  "answer": "plain text explanation with specific numbers. Use dashes (-) for bullet points. Do NOT use markdown formatting like **, *, `, or #.",
  "explanation": "1-sentence technical explanation of the SQL",
  "chart_data": {{
    "chart_type": "bar or line or pie",
    "title": "Chart Title",
    "data": [{{"name": "category", "value": 123}}]
  }}
}}

If data can't be charted, set chart_data to null.

QUESTION: {user_query}
SQL: {sql_query}
RESULTS:
{results_str}

JSON:"""
    response = llm.invoke(prompt)
    return response.content.strip()


# ── Chat Endpoint ──────────────────────────────────────────
@app.post("/api/chat")
async def chat(file: UploadFile = File(...), query: str = Form(...)):
    db_path = None
    tmp_path = None
    try:
        tmp = tempfile.NamedTemporaryFile(delete=False, suffix=".csv")
        tmp_path = tmp.name
        contents = await file.read()
        tmp.write(contents)
        tmp.close()

        db_path = tmp_path.replace(".csv", ".db")
        df = pd.read_csv(tmp_path)
        conn = sqlite3.connect(db_path)
        df.to_sql("dataset", conn, if_exists="replace", index=False)
        conn.close()
        os.unlink(tmp_path)
        tmp_path = None
        del df

        schema, col_names, sample_rows = get_schema(db_path)
        sql_query = generate_sql(schema, col_names, sample_rows, query)

        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        cursor.execute(sql_query)
        result_cols = [desc[0] for desc in cursor.description]
        results = cursor.fetchall()
        conn.close()

        raw_response = generate_final_response(query, sql_query, results, result_cols)

        cleaned = raw_response
        if cleaned.startswith("```"):
            cleaned = cleaned.split("\n", 1)[1]
            if cleaned.endswith("```"):
                cleaned = cleaned[:-3]
            cleaned = cleaned.strip()

        parsed = json.loads(cleaned)
        return {
            "answer": parsed.get("answer", "No answer generated."),
            "code_used": sql_query,
            "explanation": parsed.get("explanation", ""),
            "chart_data": parsed.get("chart_data", None),
        }

    except json.JSONDecodeError:
        return {
            "answer": raw_response if 'raw_response' in dir() else "Failed to parse AI response.",
            "code_used": sql_query if 'sql_query' in dir() else "",
            "explanation": "The AI response could not be parsed as structured JSON.",
            "chart_data": None,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if tmp_path and os.path.exists(tmp_path):
            os.unlink(tmp_path)
        if db_path and os.path.exists(db_path):
            os.unlink(db_path)


# ── Analyze Dataset Endpoint ──────────────────────────────
@app.post("/api/analyze")
async def analyze_dataset(file: UploadFile = File(...)):
    """Returns data quality info: missing values, duplicates, stats."""
    try:
        contents = await file.read()
        df = pd.read_csv(io.BytesIO(contents))

        # Basic info
        rows, cols = df.shape
        col_names = list(df.columns)

        # Missing values per column
        missing = df.isnull().sum().to_dict()
        missing_pct = ((df.isnull().sum() / len(df)) * 100).round(1).to_dict()

        # Duplicates
        duplicate_count = int(df.duplicated().sum())

        # Data types
        dtypes = df.dtypes.astype(str).to_dict()

        # Basic stats for numeric columns
        numeric_stats = {}
        for col in df.select_dtypes(include=["number"]).columns:
            numeric_stats[col] = {
                "mean": round(float(df[col].mean()), 2) if not pd.isna(df[col].mean()) else None,
                "min": round(float(df[col].min()), 2) if not pd.isna(df[col].min()) else None,
                "max": round(float(df[col].max()), 2) if not pd.isna(df[col].max()) else None,
            }

        # Unique values per column
        unique_counts = df.nunique().to_dict()

        return {
            "rows": rows,
            "columns": cols,
            "column_names": col_names,
            "dtypes": dtypes,
            "missing_values": missing,
            "missing_pct": missing_pct,
            "total_missing": int(df.isnull().sum().sum()),
            "duplicate_rows": duplicate_count,
            "unique_counts": unique_counts,
            "numeric_stats": numeric_stats,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ── Suggest Questions Endpoint ────────────────────────────
@app.post("/api/suggest")
async def suggest_questions(file: UploadFile = File(...)):
    """Generate 5 smart questions based on column names and types only (token-efficient)."""
    try:
        contents = await file.read()
        df = pd.read_csv(io.BytesIO(contents))

        # Only send column names + data types (no sample values = fewer tokens)
        col_info = [f"  - {col} ({df[col].dtype})" for col in df.columns]
        schema_str = "\n".join(col_info)

        llm = ChatGoogleGenerativeAI(model="gemini-2.5-flash", temperature=0.3)
        prompt = f"""Given a dataset with {len(df)} rows and these columns, generate exactly 5 insightful questions covering trends, comparisons, distributions, and correlations.

COLUMNS:
{schema_str}

Return ONLY a JSON array of 5 question strings, no markdown:
["question 1", "question 2", "question 3", "question 4", "question 5"]"""

        response = llm.invoke(prompt)
        text = response.content.strip()
        if text.startswith("```"):
            text = text.split("\n", 1)[1]
            if text.endswith("```"):
                text = text[:-3]
            text = text.strip()

        questions = json.loads(text)
        return {"questions": questions[:5]}
    except Exception as e:
        return {"questions": [
            "What are the key statistics of this dataset?",
            "Show the distribution of values",
            "What are the top categories?",
            "Are there any trends in the data?",
            "What correlations exist between columns?",
        ]}





# ── Export Endpoint ───────────────────────────────────────
@app.post("/api/export")
async def export_results(
    format: str = Form(...),
    data: str = Form(...),
):
    """Export chat results in CSV, XLSX, or PDF format."""
    try:
        messages = json.loads(data)

        if format == "csv":
            rows = []
            for msg in messages:
                if msg.get("type") == "user":
                    rows.append({"Role": "User", "Content": msg.get("content", ""), "SQL": "", "Explanation": ""})
                elif msg.get("type") == "ai":
                    rows.append({
                        "Role": "AI",
                        "Content": msg.get("answer", ""),
                        "SQL": msg.get("query", ""),
                        "Explanation": msg.get("explanation", ""),
                    })
            df = pd.DataFrame(rows)
            buf = io.StringIO()
            df.to_csv(buf, index=False)
            buf.seek(0)
            return StreamingResponse(
                io.BytesIO(buf.getvalue().encode()),
                media_type="text/csv",
                headers={"Content-Disposition": "attachment; filename=dataintel_results.csv"},
            )

        elif format == "xlsx":
            rows = []
            for msg in messages:
                if msg.get("type") == "user":
                    rows.append({"Role": "User", "Content": msg.get("content", ""), "SQL": "", "Explanation": ""})
                elif msg.get("type") == "ai":
                    rows.append({
                        "Role": "AI",
                        "Content": msg.get("answer", ""),
                        "SQL": msg.get("query", ""),
                        "Explanation": msg.get("explanation", ""),
                    })
            df = pd.DataFrame(rows)
            buf = io.BytesIO()
            df.to_excel(buf, index=False, engine="openpyxl")
            buf.seek(0)
            return StreamingResponse(
                buf,
                media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                headers={"Content-Disposition": "attachment; filename=dataintel_results.xlsx"},
            )

        elif format == "pdf":
            from reportlab.lib.pagesizes import A4
            from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
            from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
            from reportlab.lib.units import inch

            buf = io.BytesIO()
            doc = SimpleDocTemplate(buf, pagesize=A4)
            styles = getSampleStyleSheet()
            title_style = ParagraphStyle("Title2", parent=styles["Title"], fontSize=16, spaceAfter=20)
            q_style = ParagraphStyle("Question", parent=styles["Normal"], fontSize=11, textColor="blue", spaceAfter=6)
            a_style = ParagraphStyle("Answer", parent=styles["Normal"], fontSize=10, spaceAfter=12)

            story = [Paragraph("DataIntel AI — Analysis Report", title_style), Spacer(1, 0.2 * inch)]

            for msg in messages:
                if msg.get("type") == "user":
                    story.append(Paragraph(f"Q: {msg.get('content', '')}", q_style))
                elif msg.get("type") == "ai":
                    answer = msg.get("answer", "").replace("\n", "<br/>")
                    story.append(Paragraph(f"A: {answer}", a_style))
                    if msg.get("query"):
                        sql_style = ParagraphStyle("SQL", parent=styles["Code"], fontSize=8, spaceAfter=8)
                        story.append(Paragraph(f"SQL: {msg.get('query')}", sql_style))
                    story.append(Spacer(1, 0.15 * inch))

            doc.build(story)
            buf.seek(0)
            return StreamingResponse(
                buf,
                media_type="application/pdf",
                headers={"Content-Disposition": "attachment; filename=dataintel_results.pdf"},
            )

        else:
            raise HTTPException(status_code=400, detail="Unsupported format. Use csv, xlsx, or pdf.")

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ── Health Check ──────────────────────────────────────────
@app.get("/")
async def root():
    return {"status": "ok", "service": "DataIntel AI Backend"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
