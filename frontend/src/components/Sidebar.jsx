import { useState } from 'react';
import {
  Sparkles, Settings, FileSpreadsheet, MessageSquare,
  History, AlertTriangle, Loader2, ChevronDown,
  ChevronRight, BarChart3
} from 'lucide-react';
import FileUpload from './FileUpload';

export default function Sidebar({
  file, onFileUpload, datasetInfo, onQueryClick,
  suggestedQuestions, loadingQuestions, messages,
}) {
  const [showStats, setShowStats] = useState(false);

  const userQueries = messages.filter(m => m.type === 'user').map(m => m.content);

  return (
    <aside className="flex h-full w-80 shrink-0 flex-col border-r border-slate-100 bg-white">
      {/* Header */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-50">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-blue-500 shadow-md shadow-blue-500/20">
          <Sparkles size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-base font-bold text-slate-800 tracking-tight">DataIntel AI</h1>
          <p className="text-[10px] font-medium text-blue-500 uppercase tracking-widest">Intelligence Platform</p>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
        {/* File Upload */}
        <div>
          <h3 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-3 px-1">Data Source</h3>
          <FileUpload onFileUpload={onFileUpload} datasetInfo={datasetInfo} />
        </div>

        {/* Processing indicator */}
        {file && !datasetInfo && (
          <div className="animate-fade-in-up rounded-xl border border-amber-100 bg-amber-50/50 p-3">
            <div className="flex items-center gap-2">
              <Loader2 size={14} className="text-amber-500 animate-spin" />
              <span className="text-xs text-amber-600 font-medium">Analyzing {file.name}...</span>
            </div>
          </div>
        )}

        {/* Data Quality Info */}
        {datasetInfo && (
          <div className="rounded-xl border border-slate-100 bg-white shadow-sm">
            {/* Basic stats grid */}
            <div className="grid grid-cols-2 gap-0.5 p-3">
              <div className="rounded-lg bg-blue-50/50 px-3 py-2">
                <p className="text-[10px] text-blue-400 font-medium">ROWS</p>
                <p className="text-sm font-bold text-blue-600">{datasetInfo.rows?.toLocaleString()}</p>
              </div>
              <div className="rounded-lg bg-emerald-50/50 px-3 py-2">
                <p className="text-[10px] text-emerald-400 font-medium">COLUMNS</p>
                <p className="text-sm font-bold text-emerald-600">{datasetInfo.columns}</p>
              </div>
              <div className="rounded-lg bg-amber-50/50 px-3 py-2">
                <p className="text-[10px] text-amber-400 font-medium">MISSING</p>
                <p className="text-sm font-bold text-amber-600">{datasetInfo.total_missing ?? '—'}</p>
              </div>
              <div className="rounded-lg bg-red-50/50 px-3 py-2">
                <p className="text-[10px] text-red-400 font-medium">DUPLICATES</p>
                <p className="text-sm font-bold text-red-600">{datasetInfo.duplicate_rows ?? '—'}</p>
              </div>
            </div>

            {/* Expandable detailed stats */}
            <button
              onClick={() => setShowStats(!showStats)}
              className="flex w-full items-center gap-2 px-4 py-2 text-left border-t border-slate-50 hover:bg-slate-50/50 transition-colors"
            >
              <BarChart3 size={12} className="text-slate-400" />
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider flex-1">
                Column Details
              </span>
              {showStats ? <ChevronDown size={12} className="text-slate-400" /> : <ChevronRight size={12} className="text-slate-400" />}
            </button>

            {showStats && datasetInfo.column_names && (
              <div className="border-t border-slate-50 px-3 py-2 max-h-40 overflow-y-auto">
                {datasetInfo.column_names.map((col, i) => (
                  <div key={i} className="flex items-center justify-between py-1 border-b border-slate-50 last:border-0">
                    <span className="text-[11px] text-slate-600 font-medium truncate flex-1">{col}</span>
                    <div className="flex items-center gap-2">
                      {datasetInfo.dtypes && (
                        <span className="text-[9px] bg-slate-100 text-slate-400 rounded px-1.5 py-0.5 font-mono">
                          {datasetInfo.dtypes[col]?.replace('int64', 'int').replace('float64', 'float').replace('object', 'str') || '?'}
                        </span>
                      )}
                      {datasetInfo.missing_values && datasetInfo.missing_values[col] > 0 && (
                        <span className="text-[9px] bg-amber-50 text-amber-500 rounded px-1.5 py-0.5 flex items-center gap-0.5">
                          <AlertTriangle size={8} /> {datasetInfo.missing_values[col]}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}


        {/* AI-Generated Suggested Questions */}
        {(suggestedQuestions.length > 0 || loadingQuestions) && (
          <div className="rounded-xl border border-slate-100 bg-gradient-to-br from-blue-50/50 to-indigo-50/30 p-4">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles size={14} className="text-blue-400" />
              <h4 className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                Suggested Questions
              </h4>
            </div>
            {loadingQuestions ? (
              <div className="flex items-center gap-2 py-3">
                <Loader2 size={14} className="animate-spin text-blue-400" />
                <span className="text-xs text-slate-400">Generating smart questions...</span>
              </div>
            ) : (
              <div className="space-y-2">
                {suggestedQuestions.map((q, i) => (
                  <button
                    key={i}
                    onClick={() => onQueryClick && onQueryClick(q)}
                    className="w-full text-left rounded-lg bg-white/80 border border-blue-100/50 px-3 py-2.5 text-xs text-slate-500 cursor-pointer hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 transition-all duration-200 flex items-center gap-2 group"
                  >
                    <MessageSquare size={12} className="text-slate-300 group-hover:text-blue-400 transition-colors shrink-0" />
                    <span className="line-clamp-2">{q}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Chat History */}
        {userQueries.length > 0 && (
          <div className="rounded-xl border border-slate-100 bg-white p-4">
            <div className="flex items-center gap-2 mb-2">
              <History size={14} className="text-slate-400" />
              <h4 className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                Chat History ({userQueries.length})
              </h4>
            </div>
            <div className="space-y-1.5 max-h-36 overflow-y-auto">
              {userQueries.slice().reverse().map((q, i) => (
                <button
                  key={i}
                  onClick={() => onQueryClick && onQueryClick(q)}
                  className="w-full text-left rounded-lg px-3 py-2 text-[11px] text-slate-500 hover:bg-slate-50 hover:text-slate-700 transition-all duration-200 truncate flex items-center gap-2"
                >
                  <span className="text-slate-300 text-[9px] font-mono shrink-0">#{userQueries.length - i}</span>
                  <span className="truncate">{q}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-slate-50 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 text-white text-xs font-bold shadow-sm">DW</div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-slate-700 truncate">DataWeb Team</p>
            <p className="text-[10px] text-slate-400">Hackathon · APSIT</p>
          </div>
          <button className="rounded-lg p-1.5 text-slate-300 hover:bg-slate-100 hover:text-slate-500 transition-colors">
            <Settings size={14} />
          </button>
        </div>
      </div>
    </aside>
  );
}
