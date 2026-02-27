import { useState, useRef, useEffect } from 'react';
import {
  SendHorizonal, Loader2, Sparkles, Trash2, Code2, BarChart3,
  Download, FileText, FileSpreadsheet, File
} from 'lucide-react';
import UserMessage from './UserMessage';
import AIMessage from './AIMessage';

function SkeletonLoader() {
  const shimmerStyle = (delay = 0) => ({
    animation: 'shimmer 1.5s infinite',
    animationDelay: `${delay}s`,
    backgroundSize: '200% 100%',
    backgroundImage: 'linear-gradient(90deg, #f1f5f9 0%, #e2e8f0 50%, #f1f5f9 100%)',
  });

  return (
    <div className="flex justify-start animate-slide-in-left">
      <div className="flex items-start gap-3 max-w-[80%] w-full">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-emerald-500 text-white shadow-sm">
          <Sparkles size={14} className="animate-spin" style={{ animationDuration: '3s' }} />
        </div>
        <div className="space-y-3 flex-1 min-w-0">
          <div className="rounded-2xl rounded-tl-md bg-white border border-slate-100 px-5 py-4 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <div className="flex gap-1.5">
                {[0, 1, 2].map(i => (
                  <div key={i} className="h-1.5 w-1.5 rounded-full bg-emerald-400"
                    style={{ animation: 'bounce-dot 1.4s ease-in-out infinite', animationDelay: `${i * 0.16}s` }} />
                ))}
              </div>
              <span className="text-xs font-medium text-emerald-500">Analyzing your data...</span>
            </div>
            <div className="space-y-2.5">
              <div className="h-3 rounded-full bg-slate-100 w-full" style={shimmerStyle(0)} />
              <div className="h-3 rounded-full bg-slate-100 w-4/5" style={shimmerStyle(0.1)} />
              <div className="h-3 rounded-full bg-slate-100 w-3/5" style={shimmerStyle(0.2)} />
            </div>
          </div>
          <div className="rounded-xl border border-slate-100 bg-white shadow-sm overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-2.5">
              <Code2 size={14} className="text-slate-200" />
              <div className="h-2.5 rounded-full bg-slate-100 w-24" style={shimmerStyle(0.3)} />
            </div>
          </div>
          <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <BarChart3 size={13} className="text-slate-200" />
              <div className="h-2.5 rounded-full bg-slate-100 w-28" style={shimmerStyle(0.4)} />
            </div>
            <div className="rounded-lg border border-slate-100 bg-slate-50/50 h-32 flex items-end gap-3 px-6 pb-4 pt-4">
              {[60, 85, 45, 70, 55].map((h, i) => (
                <div key={i} className="flex-1 rounded-t-md" style={{
                  height: `${h}%`, ...shimmerStyle(i * 0.15),
                  backgroundImage: 'linear-gradient(90deg, #e2e8f0 0%, #cbd5e1 50%, #e2e8f0 100%)',
                }} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ExportDropdown({ onExport }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-400 hover:bg-blue-50 hover:text-blue-500 transition-all duration-200"
      >
        <Download size={12} />
        Export
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-1 w-40 rounded-xl border border-slate-100 bg-white shadow-lg py-1 z-50 animate-fade-in-up">
          <button onClick={() => { onExport('csv'); setOpen(false); }}
            className="flex w-full items-center gap-2 px-3 py-2 text-xs text-slate-600 hover:bg-slate-50 transition-colors">
            <FileText size={13} className="text-emerald-500" /> Export as CSV
          </button>
          <button onClick={() => { onExport('xlsx'); setOpen(false); }}
            className="flex w-full items-center gap-2 px-3 py-2 text-xs text-slate-600 hover:bg-slate-50 transition-colors">
            <FileSpreadsheet size={13} className="text-blue-500" /> Export as Excel
          </button>
          <button onClick={() => { onExport('pdf'); setOpen(false); }}
            className="flex w-full items-center gap-2 px-3 py-2 text-xs text-slate-600 hover:bg-slate-50 transition-colors">
            <File size={13} className="text-red-500" /> Export as PDF
          </button>
        </div>
      )}
    </div>
  );
}

export default function ChatArea({ messages, onSendMessage, isLoading, onClearChat, onExport }) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    onSendMessage(input.trim());
    setInput('');
  };

  return (
    <div className="flex h-full flex-1 flex-col bg-slate-50/50">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 bg-white/80 backdrop-blur-sm px-8 py-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-700">Conversation</h2>
          <p className="text-xs text-slate-400 mt-0.5">Ask anything about your dataset</p>
        </div>
        <div className="flex items-center gap-2">
          {messages.length > 0 && <ExportDropdown onExport={onExport} />}
          {messages.length > 0 && (
            <button onClick={onClearChat}
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-400 hover:bg-red-50 hover:text-red-500 transition-all duration-200">
              <Trash2 size={12} /> Clear
            </button>
          )}
          <div className="flex items-center gap-2 ml-2">
            <span className={`flex h-2 w-2 rounded-full ${isLoading ? 'bg-amber-400' : 'bg-emerald-400'} animate-pulse-gentle`} />
            <span className="text-[11px] font-medium text-slate-400">
              {isLoading ? 'Processing...' : 'AI Ready'}
            </span>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-8 py-6 space-y-6">
        {messages.length === 0 && !isLoading && (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-100 to-indigo-100 mb-4 shadow-sm">
              <Sparkles size={28} className="text-blue-500" />
            </div>
            <h3 className="text-lg font-semibold text-slate-700 mb-1">Welcome to DataIntel AI</h3>
            <p className="text-sm text-slate-400 max-w-sm mb-4">
              Upload a CSV dataset and start asking questions in natural language.
            </p>
            <div className="flex gap-2">
              <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-[10px] font-medium text-blue-600">📊 Charts</span>
              <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-medium text-emerald-600">🔍 Analysis</span>
              <span className="inline-flex items-center rounded-full bg-amber-50 px-3 py-1 text-[10px] font-medium text-amber-600">💡 Explanations</span>
            </div>
          </div>
        )}

        {messages.map((msg, i) =>
          msg.type === 'user' ? (
            <UserMessage key={i} content={msg.content} />
          ) : (
            <AIMessage key={i} answer={msg.answer} query={msg.query} explanation={msg.explanation} chartData={msg.chartData} isError={msg.isError} />
          )
        )}

        {isLoading && <SkeletonLoader />}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-slate-100 bg-white/80 backdrop-blur-sm px-8 py-4">
        <form onSubmit={handleSubmit} className="flex items-center gap-3">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isLoading ? "AI is analyzing your data..." : "Ask a question about your data..."}
            disabled={isLoading}
            className="flex-1 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm text-slate-700 placeholder:text-slate-300 focus:border-blue-300 focus:outline-none focus:ring-4 focus:ring-blue-100 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className={`flex h-11 w-11 items-center justify-center rounded-xl shadow-md transition-all duration-200
              ${input.trim() && !isLoading
                ? 'bg-gradient-to-br from-blue-600 to-blue-500 text-white hover:shadow-lg hover:shadow-blue-500/25 hover:scale-105 active:scale-95'
                : 'bg-slate-100 text-slate-300 cursor-not-allowed shadow-none'}`}
          >
            {isLoading ? <Loader2 size={18} className="animate-spin" /> : <SendHorizonal size={18} />}
          </button>
        </form>
      </div>
    </div>
  );
}
