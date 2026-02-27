import { Link } from 'react-router-dom';
import {
  Sparkles, Database, BarChart3, Code2, Shield,
  ArrowRight, Zap, Upload, MessageSquare, FileSpreadsheet
} from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 text-white overflow-y-auto">
      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-5 max-w-6xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 shadow-lg shadow-blue-500/30">
            <Sparkles size={20} className="text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight">DataIntel AI</span>
        </div>
        <div className="flex items-center gap-6">
          <a href="#features" className="text-sm text-slate-400 hover:text-white transition-colors">Features</a>
          <a href="#how-it-works" className="text-sm text-slate-400 hover:text-white transition-colors">How it Works</a>
          <a href="#about" className="text-sm text-slate-400 hover:text-white transition-colors">About Us</a>
          <Link
            to="/app"
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-500 px-5 py-2.5 text-sm font-semibold shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/40 transition-all duration-300 hover:scale-105"
          >
            Launch App <ArrowRight size={16} />
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-8 pt-20 pb-24 text-center">
        <div className="inline-flex items-center gap-2 rounded-full bg-blue-500/10 border border-blue-500/20 px-4 py-1.5 mb-6">
          <Zap size={14} className="text-blue-400" />
          <span className="text-xs font-medium text-blue-300">Powered by Google Gemini 2.5 Flash</span>
        </div>
        <h1 className="text-5xl md:text-6xl font-extrabold leading-tight mb-6 bg-gradient-to-r from-white via-blue-100 to-blue-300 bg-clip-text text-transparent">
          Ask Questions. <br />Get Data-Backed Answers.
        </h1>
        <p className="text-lg text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
          Upload any CSV dataset and query it using natural language. Our AI converts your questions
          into SQL, executes them on your actual data, and delivers verified, hallucination-free insights
          with auto-generated visualizations.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link
            to="/app"
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-500 px-8 py-3.5 text-base font-semibold shadow-xl shadow-blue-500/30 hover:shadow-2xl hover:shadow-blue-500/50 transition-all duration-300 hover:scale-105"
          >
            Get Started <ArrowRight size={18} />
          </Link>
          <a
            href="#how-it-works"
            className="rounded-xl border border-slate-700 px-8 py-3.5 text-base font-semibold text-slate-300 hover:bg-slate-800/50 hover:border-slate-600 transition-all duration-300"
          >
            Learn More
          </a>
        </div>

        {/* Stats */}
        <div className="flex items-center justify-center gap-12 mt-16">
          {[
            { label: 'Zero Hallucination', value: '100%', desc: 'Data-grounded answers' },
            { label: 'LLM Calls', value: '2', desc: 'Per query (optimized)' },
            { label: 'Export Formats', value: '3', desc: 'CSV, Excel, PDF' },
          ].map((s, i) => (
            <div key={i} className="text-center">
              <p className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">{s.value}</p>
              <p className="text-xs text-slate-500 mt-1">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-6xl mx-auto px-8 py-20">
        <h2 className="text-3xl font-bold text-center mb-3">Powerful Features</h2>
        <p className="text-sm text-slate-400 text-center mb-12">Everything you need to analyze data without writing code</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: <Database size={22} />, title: 'Text-to-SQL Engine', desc: 'Natural language is converted to optimized SQLite queries. Data lives on disk, not in RAM — scales to millions of rows.' },
            { icon: <Shield size={22} />, title: 'Anti-Hallucination', desc: 'Every answer is derived from real SQL execution on your actual data. Gemini never invents numbers — it only formats results.' },
            { icon: <BarChart3 size={22} />, title: 'Auto Visualizations', desc: 'Charts are generated dynamically based on query results. Supports bar, line, and pie charts via Recharts.' },
            { icon: <Code2 size={22} />, title: 'Full Transparency', desc: 'See the exact SQL query executed for every answer. Copy it, verify it, or learn from it.' },
            { icon: <FileSpreadsheet size={22} />, title: 'Data Quality Analysis', desc: 'Instant overview of missing values, duplicates, column types, and statistics on upload.' },
            { icon: <MessageSquare size={22} />, title: 'Smart Suggestions', desc: 'AI generates dataset-specific questions on upload so you can start exploring immediately.' },
          ].map((f, i) => (
            <div key={i} className="rounded-2xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm p-6 hover:border-blue-500/30 hover:bg-slate-800/50 transition-all duration-300 group">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400 mb-4 group-hover:bg-blue-500/20 transition-colors">
                {f.icon}
              </div>
              <h3 className="text-sm font-semibold mb-2">{f.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="max-w-4xl mx-auto px-8 py-20">
        <h2 className="text-3xl font-bold text-center mb-3">How It Works</h2>
        <p className="text-sm text-slate-400 text-center mb-12">3 simple steps from question to insight</p>
        <div className="space-y-8">
          {[
            { step: '01', icon: <Upload size={20} />, title: 'Upload Any CSV', desc: 'Drag and drop your dataset. It\'s ingested into a temporary SQLite database on disk — RAM efficient and privacy-safe.' },
            { step: '02', icon: <MessageSquare size={20} />, title: 'Ask in Plain English', desc: 'Type your question naturally. Gemini converts it to an optimized SQL query and executes it against your real data.' },
            { step: '03', icon: <BarChart3 size={20} />, title: 'Get Verified Insights', desc: 'Receive a structured response: natural language answer, the exact SQL used, an explanation, and an auto-generated chart.' },
          ].map((s, i) => (
            <div key={i} className="flex items-start gap-6 rounded-2xl border border-slate-800 bg-slate-900/30 p-6 hover:border-blue-500/20 transition-all duration-300">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-500 text-white text-sm font-bold shadow-lg shadow-blue-500/20">
                {s.step}
              </div>
              <div>
                <h3 className="text-sm font-semibold mb-1 flex items-center gap-2">{s.icon} {s.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* About Us */}
      <section id="about" className="max-w-4xl mx-auto px-8 py-20">
        <h2 className="text-3xl font-bold text-center mb-3">About Us</h2>
        <p className="text-center text-sm text-slate-400 max-w-xl mx-auto mb-10">
          We're the DataWeb team from APSIT, building intelligent tools that democratize data analysis.
        </p>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-8 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-500 mx-auto mb-4 shadow-xl shadow-blue-500/30">
            <span className="text-xl font-bold">DW</span>
          </div>
          <h3 className="text-lg font-bold mb-2">DataWeb Team</h3>
          <p className="text-xs text-slate-400 mb-4">APSIT Hackathon 2026</p>
          <p className="text-sm text-slate-400 leading-relaxed max-w-lg mx-auto">
            Our mission is to make data insights accessible to everyone — no SQL knowledge required.
            We built DataIntel AI to prove that conversational interfaces, powered by modern LLMs and grounded in real data execution,
            can eliminate the gap between business users and their data.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 mt-10">
        <div className="max-w-6xl mx-auto px-8 py-8 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-blue-400" />
            <span className="text-sm font-semibold text-slate-500">DataIntel AI</span>
          </div>
          <p className="text-xs text-slate-600">Built with ❤️ at APSIT Hackathon 2026</p>
        </div>
      </footer>
    </div>
  );
}
