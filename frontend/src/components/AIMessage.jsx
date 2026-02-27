import { useState } from 'react';
import {
  Bot, ChevronDown, ChevronRight, Code2, Lightbulb,
  BarChart3, Copy, Check, AlertCircle
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, LineChart, Line,
  ResponsiveContainer, Legend
} from 'recharts';

const CHART_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];

function ChartRenderer({ chartData }) {
  if (!chartData || !chartData.data || chartData.data.length === 0) return null;

  const { chart_type, title, data } = chartData;

  return (
    <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm animate-fade-in-up">
      <div className="flex items-center gap-2 mb-3">
        <BarChart3 size={13} className="text-blue-500" />
        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
          Data Visualization
        </span>
      </div>
      {title && (
        <p className="text-xs font-semibold text-slate-600 mb-3 px-1">{title}</p>
      )}
      <div className="rounded-lg bg-gradient-to-br from-slate-50 to-blue-50/30 border border-slate-100 p-3">
        <ResponsiveContainer width="100%" height={220}>
          {chart_type === 'pie' ? (
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                dataKey="value"
                nameKey="name"
                paddingAngle={3}
                label={({ name, value }) => `${name}: ${value}`}
              >
                {data.map((_, i) => (
                  <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          ) : chart_type === 'line' ? (
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <Tooltip
                contentStyle={{
                  borderRadius: '8px', border: '1px solid #e2e8f0',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.07)', fontSize: '12px'
                }}
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#3b82f6"
                strokeWidth={2.5}
                dot={{ fill: '#3b82f6', r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          ) : (
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <Tooltip
                contentStyle={{
                  borderRadius: '8px', border: '1px solid #e2e8f0',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.07)', fontSize: '12px'
                }}
              />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {data.map((_, i) => (
                  <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default function AIMessage({ answer, query, explanation, chartData, isError }) {
  const [codeExpanded, setCodeExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(query || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex justify-start animate-slide-in-left" style={{ animationDelay: '0.05s' }}>
      <div className="flex items-start gap-3 max-w-[80%]">
        {/* AI Avatar */}
        <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full shadow-sm ${
          isError
            ? 'bg-gradient-to-br from-red-400 to-red-500 text-white'
            : 'bg-gradient-to-br from-emerald-400 to-emerald-500 text-white'
        }`}>
          {isError ? <AlertCircle size={15} strokeWidth={2.5} /> : <Bot size={15} strokeWidth={2.5} />}
        </div>

        {/* Message Content */}
        <div className="space-y-3 flex-1 min-w-0">
          {/* Natural Language Answer */}
          <div className={`rounded-2xl rounded-tl-md px-5 py-4 shadow-sm ${
            isError
              ? 'bg-red-50 border border-red-100'
              : 'bg-white border border-slate-100'
          }`}>
            <p className={`text-sm leading-relaxed whitespace-pre-line ${
              isError ? 'text-red-600' : 'text-slate-700'
            }`}>{answer}</p>
          </div>

          {/* Executed Logic (Collapsible) */}
          {query && (
            <div className="rounded-xl border border-slate-100 bg-white shadow-sm overflow-hidden transition-all duration-200">
              <button
                onClick={() => setCodeExpanded(!codeExpanded)}
                className="flex w-full items-center gap-2 px-4 py-2.5 text-left hover:bg-slate-50/80 transition-colors"
              >
                <Code2 size={14} className="text-blue-500" />
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex-1">
                  Executed Logic
                </span>
                {codeExpanded ? (
                  <ChevronDown size={14} className="text-slate-400" />
                ) : (
                  <ChevronRight size={14} className="text-slate-400" />
                )}
              </button>

              {codeExpanded && (
                <div className="border-t border-slate-50 px-4 py-3 bg-slate-50/50">
                  <div className="relative group">
                    <pre className="text-xs font-mono bg-slate-900 text-slate-200 rounded-lg p-4 overflow-x-auto leading-relaxed">
                      <code>{query}</code>
                    </pre>
                    <button
                      onClick={handleCopy}
                      className="absolute top-2 right-2 rounded-md p-1.5 bg-slate-700/80 text-slate-300 opacity-0 group-hover:opacity-100 hover:bg-slate-600 transition-all duration-200"
                    >
                      {copied ? <Check size={12} /> : <Copy size={12} />}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Explanation */}
          {explanation && (
            <div className="rounded-xl border border-slate-100 bg-white px-4 py-3 shadow-sm">
              <div className="flex items-center gap-2 mb-1.5">
                <Lightbulb size={13} className="text-amber-400" />
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Explanation</span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">{explanation}</p>
            </div>
          )}

          {/* Chart Visualization */}
          {chartData && <ChartRenderer chartData={chartData} />}
        </div>
      </div>
    </div>
  );
}
