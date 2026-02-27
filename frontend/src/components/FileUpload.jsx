import { useState, useRef } from 'react';
import { Upload, FileSpreadsheet, X, CheckCircle2, Database, Rows3, Columns3 } from 'lucide-react';

export default function FileUpload({ onFileUpload, datasetInfo }) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.name.endsWith('.csv')) {
      processFile(file);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file) => {
    setIsUploading(true);
    setUploadedFile(file);
    setTimeout(() => {
      setIsUploading(false);
      if (onFileUpload) onFileUpload(file);
    }, 1200);
  };

  const removeFile = () => {
    setUploadedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-4">
      {/* Upload Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`
          relative cursor-pointer rounded-xl border-2 border-dashed p-6 text-center
          transition-all duration-300 ease-out
          ${isDragging
            ? 'border-blue-400 bg-blue-50 scale-[1.02]'
            : 'border-slate-200 bg-white hover:border-blue-300 hover:bg-blue-50/30'
          }
        `}
        style={{ boxShadow: isDragging ? '0 0 0 4px rgba(59,130,246,0.1)' : 'none' }}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          onChange={handleFileSelect}
          className="hidden"
        />

        <div className={`
          mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl
          transition-all duration-300
          ${isDragging ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-400'}
        `}>
          <Upload size={22} strokeWidth={2} />
        </div>

        <p className="text-sm font-semibold text-slate-700">
          {isDragging ? 'Drop your CSV here' : 'Upload Dataset'}
        </p>
        <p className="mt-1 text-xs text-slate-400">
          Drag & drop or click to browse • CSV files only
        </p>
      </div>

      {/* Uploaded File */}
      {uploadedFile && (
        <div className="animate-fade-in-up rounded-xl border border-slate-100 bg-white p-3 shadow-sm">
          <div className="flex items-center gap-3">
            <div className={`
              flex h-9 w-9 items-center justify-center rounded-lg
              ${isUploading ? 'bg-amber-50 text-amber-500' : 'bg-emerald-50 text-emerald-500'}
            `}>
              {isUploading ? (
                <FileSpreadsheet size={18} className="animate-pulse-gentle" />
              ) : (
                <CheckCircle2 size={18} />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-700 truncate">{uploadedFile.name}</p>
              <p className="text-xs text-slate-400">
                {isUploading ? 'Processing...' : `${(uploadedFile.size / 1024).toFixed(1)} KB`}
              </p>
            </div>
            {!isUploading && (
              <button
                onClick={(e) => { e.stopPropagation(); removeFile(); }}
                className="rounded-lg p-1.5 text-slate-300 hover:bg-red-50 hover:text-red-400 transition-colors"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Upload Progress Bar */}
          {isUploading && (
            <div className="mt-3 h-1.5 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-blue-400"
                style={{
                  animation: 'shimmer 1.5s infinite',
                  backgroundSize: '200% 100%',
                  backgroundImage: 'linear-gradient(90deg, #3b82f6 0%, #60a5fa 50%, #3b82f6 100%)',
                  width: '100%'
                }}
              />
            </div>
          )}
        </div>
      )}

      {/* Dataset Info */}
      {datasetInfo && !isUploading && (
        <div className="animate-fade-in-up rounded-xl border border-slate-100 bg-gradient-to-br from-white to-slate-50/50 p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <Database size={14} className="text-blue-500" />
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Dataset Info
            </h4>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg bg-blue-50/60 px-3 py-2.5">
              <div className="flex items-center gap-1.5 mb-1">
                <Rows3 size={12} className="text-blue-400" />
                <span className="text-[10px] font-medium text-blue-400 uppercase tracking-wide">Rows</span>
              </div>
              <p className="text-lg font-bold text-blue-700">{datasetInfo.rows?.toLocaleString()}</p>
            </div>
            <div className="rounded-lg bg-emerald-50/60 px-3 py-2.5">
              <div className="flex items-center gap-1.5 mb-1">
                <Columns3 size={12} className="text-emerald-400" />
                <span className="text-[10px] font-medium text-emerald-400 uppercase tracking-wide">Columns</span>
              </div>
              <p className="text-lg font-bold text-emerald-700">{datasetInfo.columns}</p>
            </div>
          </div>
          {datasetInfo.columnNames && (
            <div className="mt-3 pt-3 border-t border-slate-100">
              <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wide mb-1.5">Fields</p>
              <div className="flex flex-wrap gap-1">
                {datasetInfo.columnNames.slice(0, 8).map((col, i) => (
                  <span key={i} className="inline-block rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500">
                    {col}
                  </span>
                ))}
                {datasetInfo.columnNames.length > 8 && (
                  <span className="inline-block rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-400">
                    +{datasetInfo.columnNames.length - 8} more
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
