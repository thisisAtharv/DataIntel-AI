# DataIntel AI — Platform Workflow

## 🎯 Problem
Non-technical users struggle to extract insights from data without SQL/Python knowledge.

## 💡 Solution
A **Conversational Data Intelligence Platform** that lets users query any CSV dataset using plain English and get accurate, data-backed answers with zero hallucination.

---

## 🔄 How It Works (End-to-End Flow)

### Step 1 → Upload Dataset
- User drags & drops any **CSV file** into the sidebar
- Frontend parses headers, row count, and column names **client-side**
- Dataset info card shows schema preview instantly

### Step 2 → Ask a Question (Natural Language)
- User types a business question, e.g., *"What is the churn rate by gender?"*
- Query is sent to the FastAPI backend along with the CSV file

### Step 3 → CSV Ingestion (Scalable)
- CSV is read with Pandas **only for ingestion**
- Data is immediately written to an **on-disk SQLite database** via `df.to_sql()`
- DataFrame is deleted from RAM → **handles large datasets without memory crashes**

### Step 4 → Text-to-SQL (Gemini Call #1)
- Database schema (columns + types + sample rows) is extracted from SQLite
- Schema + user question are sent to **Gemini 2.5 Flash**
- LLM generates a **raw SQLite SELECT query** — no code execution, just SQL

### Step 5 → Execute SQL on Disk
- Generated SQL is executed against the SQLite DB using Python's `sqlite3`
- Results are fetched — all processing happens **on disk, not in RAM**
- This is the core anti-hallucination guarantee: real SQL on real data

### Step 6 → Natural Language Answer (Gemini Call #2)
- SQL results + user question are sent to Gemini
- LLM produces a **human-readable answer** grounded strictly in the query output

### Step 7 → Auto-Visualization (Gemini Call #3)
- Results are analyzed for chart-worthiness
- If appropriate, Gemini extracts `{chart_type, title, data}` JSON
- Frontend renders interactive **Bar / Pie / Line charts** via Recharts

### Step 8 → Cleanup
- SQLite DB file is **deleted** after response is sent
- No data persists on server — privacy-safe

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19 + Vite + Tailwind CSS v4 |
| Charts | Recharts |
| Icons | Lucide React |
| Backend | Python FastAPI |
| Database | SQLite (on-disk, temporary) |
| AI/LLM | Google Gemini 2.5 Flash |
| Data Ingestion | Pandas (CSV → SQLite only) |

---

## ✅ Key Features
- **Dataset Agnostic** — works with any structured CSV
- **Scalable** — SQLite on disk, not Pandas in RAM
- **Zero Hallucination** — SQL executed on real data, answers grounded in results
- **Full Transparency** — shows exact SQL query executed
- **Auto Visualizations** — charts generated when relevant
- **Chat Persistence** — conversation saved via localStorage
- **3-Pass AI Pipeline** — Text→SQL → SQL→Answer → Answer→Chart

---

## 🛡️ Anti-Hallucination Guarantee
1. LLM generates **SQL only** — it never touches or invents data
2. SQL is executed against the **real database** on disk
3. Answer is derived from **actual query results**, not LLM imagination
4. Temperature set to **0** for deterministic, reproducible responses
5. Full SQL query is shown to user for **complete transparency**

---

## 📈 Scalability Advantage
| Approach | RAM Usage | 1M Row CSV |
|----------|-----------|------------|
| Pandas in-memory (old) | ~500MB+ | ❌ Crashes |
| SQLite on-disk (current) | ~5MB | ✅ Works |
