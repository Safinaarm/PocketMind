import React, { useRef, useState } from 'react';
import { UploadCloud, FileText, AlertCircle, X, Loader2 } from 'lucide-react';
import { extractFileContent, type ExtractedFileResult } from '../services/fileExtractor';

interface FileDropzoneProps {
  onFileExtracted: (result: ExtractedFileResult) => void;
  onClear: () => void;
  activeFile: ExtractedFileResult | null;
  disabled?: boolean;
}

export const FileDropzone: React.FC<FileDropzoneProps> = ({
  onFileExtracted,
  onClear,
  activeFile,
  disabled,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [extractionMsg, setExtractionMsg] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleProcessFile = async (file: File) => {
    setIsLoading(true);
    setErrorMsg(null);
    setExtractionMsg(`Membaca ${file.name}...`);

    try {
      const result = await extractFileContent(file, (current, total) => {
        setExtractionMsg(`Mengekstrak halaman PDF ${current} dari ${total}...`);
      });

      if (!result.text || result.text.trim().length === 0) {
        throw new Error('File tidak memiliki teks yang dapat diekstrak atau berupa gambar hasil scan.');
      }

      onFileExtracted(result);
    } catch (err: any) {
      setErrorMsg(err.message || 'Gagal mengekstrak teks dari file.');
    } finally {
      setIsLoading(false);
      setExtractionMsg('');
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled || isLoading) return;

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleProcessFile(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled && !isLoading) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleProcessFile(e.target.files[0]);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  if (activeFile) {
    return (
      <div className="flex items-center justify-between p-3.5 bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-500/30 rounded-xl text-xs transition-colors">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="p-2 rounded-lg bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 shrink-0">
            <FileText className="w-4 h-4" />
          </div>
          <div className="truncate">
            <div className="flex items-center gap-2">
              <span className="font-medium text-slate-900 dark:text-slate-100 truncate">{activeFile.fileName}</span>
              <span className="text-[10px] bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 px-1.5 py-0.5 rounded font-mono">
                {activeFile.fileType.toUpperCase()}
              </span>
            </div>
            <p className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5">
              {formatFileSize(activeFile.fileSize)}
              {activeFile.pageCount ? ` • ${activeFile.pageCount} Halaman` : ''} • Teks berhasil diekstrak
            </p>
          </div>
        </div>

        <button
          onClick={onClear}
          className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          title="Hapus file dan reset"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div>
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => !disabled && !isLoading && inputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-4 sm:p-5 text-center transition-all cursor-pointer ${
          isDragging
            ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 scale-[0.99]'
            : 'border-slate-300 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-700 bg-slate-50/60 dark:bg-slate-900/30 hover:bg-slate-100/60 dark:hover:bg-slate-900/50'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".txt,.md,.pdf,.csv"
          onChange={handleChange}
          disabled={disabled || isLoading}
          className="hidden"
        />

        <div className="flex flex-col items-center justify-center gap-2">
          {isLoading ? (
            <div className="flex flex-col items-center gap-2 text-indigo-600 dark:text-indigo-400 py-1">
              <Loader2 className="w-6 h-6 animate-spin" />
              <span className="text-xs font-medium">{extractionMsg || 'Membaca dokumen...'}</span>
            </div>
          ) : (
            <>
              <div className="p-2.5 rounded-full bg-slate-200 dark:bg-slate-800/80 text-indigo-600 dark:text-indigo-400">
                <UploadCloud className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                  <span className="text-indigo-600 dark:text-indigo-400 underline decoration-indigo-400/40 underline-offset-2">
                    Pilih file dokumen
                  </span>{' '}
                  atau seret ke sini
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  Mendukung file <span className="text-slate-700 dark:text-slate-300 font-mono">.txt, .md, .pdf, .csv</span> (diproses 100% di browser)
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      {errorMsg && (
        <div className="flex items-center gap-2 mt-2 p-2.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/40 rounded-lg text-rose-700 dark:text-rose-300 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
};
