import { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import ChatArea from './components/ChatArea';

const API_URL = 'http://localhost:8000';
const STORAGE_KEY = 'dataintel_chat_history';

function loadMessages() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch { return []; }
}

function saveMessages(messages) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(messages)); }
  catch { /* ignore */ }
}

export default function App() {
  const [file, setFile] = useState(null);
  const [messages, setMessages] = useState(loadMessages);
  const [datasetInfo, setDatasetInfo] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [suggestedQuestions, setSuggestedQuestions] = useState([]);
  const [loadingQuestions, setLoadingQuestions] = useState(false);


  useEffect(() => { saveMessages(messages); }, [messages]);

  const parseClientSide = (uploadedFile) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const lines = e.target.result.split('\n').filter(l => l.trim());
      const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
      setDatasetInfo({
        fileName: uploadedFile.name,
        fileSize: uploadedFile.size,
        rows: lines.length - 1,
        columns: headers.length,
        column_names: headers,
      });
    };
    reader.readAsText(uploadedFile);
  };

  const handleFileUpload = async (uploadedFile) => {
    setFile(uploadedFile);
    setSuggestedQuestions([]);

    // 1. Call /api/analyze for rich data quality info
    try {
      const formData = new FormData();
      formData.append('file', uploadedFile);
      const res = await fetch(`${API_URL}/api/analyze`, { method: 'POST', body: formData });
      if (res.ok) {
        const info = await res.json();
        setDatasetInfo({ fileName: uploadedFile.name, fileSize: uploadedFile.size, ...info });
      } else {
        // Backend returned error — fall back to client-side
        parseClientSide(uploadedFile);
      }
    } catch {
      // Network error — fall back to client-side
      parseClientSide(uploadedFile);
    }

    // 2. Call /api/suggest for AI-generated questions (independent of analyze)
    setLoadingQuestions(true);
    try {
      const formData2 = new FormData();
      formData2.append('file', uploadedFile);
      const res2 = await fetch(`${API_URL}/api/suggest`, { method: 'POST', body: formData2 });
      if (res2.ok) {
        const data = await res2.json();
        setSuggestedQuestions(data.questions || []);
      }
    } catch { /* ignore */ }
    finally { setLoadingQuestions(false); }
  };

  const handleSendMessage = useCallback(async (content) => {
    if (!file) {
      setMessages(prev => [...prev,
        { type: 'user', content },
        { type: 'ai', answer: '⚠️ Please upload a CSV dataset first.', query: null, explanation: null, chartData: null, isError: true },
      ]);
      return;
    }
    if (!content.trim()) return;

    setMessages(prev => [...prev, { type: 'user', content }]);
    setIsLoading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('query', content);
      const response = await fetch(`${API_URL}/api/chat`, { method: 'POST', body: formData });
      if (!response.ok) {
        const err = await response.json().catch(() => ({ detail: 'Server error' }));
        throw new Error(err.detail || `HTTP ${response.status}`);
      }
      const data = await response.json();
      setMessages(prev => [...prev, {
        type: 'ai', answer: data.answer, query: data.code_used,
        explanation: data.explanation, chartData: data.chart_data || null, isError: false,
      }]);
    } catch (error) {
      setMessages(prev => [...prev, {
        type: 'ai', answer: `Something went wrong: ${error.message}`,
        query: null, explanation: 'Make sure the FastAPI backend is running on port 8000.',
        chartData: null, isError: true,
      }]);
    } finally { setIsLoading(false); }
  }, [file]);

  const handleClearChat = () => {
    setMessages([]);
    localStorage.removeItem(STORAGE_KEY);
  };



  const handleExport = async (format) => {
    try {
      const formData = new FormData();
      formData.append('format', format);
      formData.append('data', JSON.stringify(messages));
      const res = await fetch(`${API_URL}/api/export`, { method: 'POST', body: formData });
      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const ext = format === 'xlsx' ? 'xlsx' : format === 'pdf' ? 'pdf' : 'csv';
        a.download = `dataintel_results.${ext}`;
        a.click();
        URL.revokeObjectURL(url);
      }
    } catch { /* ignore */ }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50">
      <Sidebar
        file={file}
        onFileUpload={handleFileUpload}
        datasetInfo={datasetInfo}
        onQueryClick={handleSendMessage}
        suggestedQuestions={suggestedQuestions}
        loadingQuestions={loadingQuestions}
        messages={messages}
      />
      <ChatArea
        messages={messages}
        onSendMessage={handleSendMessage}
        isLoading={isLoading}
        onClearChat={handleClearChat}
        onExport={handleExport}
      />
    </div>
  );
}
