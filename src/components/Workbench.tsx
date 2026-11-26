import React, { useState } from 'react';
import {
  FileText,
  Smile,
  Languages,
  Play,
  Cpu,
} from 'lucide-react';
import type { TaskType } from '../types';
import { FileDropzone } from './FileDropzone';
import { ResultCard } from './ResultCard';
import type { ExtractedFileResult } from '../services/fileExtractor';

interface WorkbenchProps {
  onRunTask: (params: {
    task: TaskType;
    modelId: string;
    text: string;
    options?: { minLength?: number; maxLength?: number };
    sourceFile?: ExtractedFileResult | null;
  }) => Promise<void>;
  isProcessing: boolean;
  result: any;
  resultMeta?: {
    task: TaskType;
    durationMs: number;
    originalText: string;
    isSaved: boolean;
  } | null;
  onSaveToHistory: () => Promise<void>;
}

// Contoh teks artikel untuk uji coba cepat 1-klik
const SAMPLE_TEXTS: Record<TaskType, string> = {
  summarization:
    'Kecerdasan Buatan berbasis browser (In-Browser AI) menjadi tonggak baru dalam evolusi privasi data digital. Dengan memanfaatkan WebAssembly (WASM) dan WebGPU, model pembelajaran mesin kini dapat dieksekusi secara native langsung di perangkat pengguna seperti laptop atau ponsel pintar, tanpa perlu mengirimkan satu bita pun data ke server eksternal atau penyedia API pihak ketiga. Pendekatan ini tidak hanya meniadakan risiko kebocoran data pribadi pada dokumen rahasia, tetapi juga memungkinkan aplikasi bekerja secara penuh saat koneksi internet terputus total. Ditambah dengan teknologi Progressive Web App (PWA) dan Cache Storage, pengguna dapat menikmati asisten cerdas yang mandiri dan portabel ke mana saja.',
  'sentiment-analysis':
    'Saya sangat puas dengan kebebasan menggunakan alat ini tanpa khawatir privasi saya dilacak. Tampilannya bersih, eksekusi model di browser terasa cepat, dan bekerja sempurna saat saya bepergian tanpa sinyal!',
  translation:
    'Artificial intelligence running entirely inside the web browser is revolutionizing personal data privacy. No API keys, no server costs, and total offline capability.',
};

export const Workbench: React.FC<WorkbenchProps> = ({
  onRunTask,
  isProcessing,
  result,
  resultMeta,
  onSaveToHistory,
}) => {
  const [activeTask, setActiveTask] = useState<TaskType>('summarization');
  const [inputText, setInputText] = useState('');
  const [selectedModel, setSelectedModel] = useState<string>('Xenova/distilbart-cnn-6-6');
  const [summaryLength, setSummaryLength] = useState<'short' | 'medium' | 'detailed'>('medium');
  const [activeFile, setActiveFile] = useState<ExtractedFileResult | null>(null);

  // Update default model saat ganti tab
  const handleTaskChange = (task: TaskType) => {
    setActiveTask(task);
    if (task === 'summarization') {
      setSelectedModel('Xenova/distilbart-cnn-6-6');
    } else if (task === 'sentiment-analysis') {
      setSelectedModel('Xenova/distilbert-base-uncased-finetuned-sst-2-english');
    } else if (task === 'translation') {
      setSelectedModel('Xenova/opus-mt-en-id');
    }
  };

  const handleFileExtracted = (extracted: ExtractedFileResult) => {
    setActiveFile(extracted);
    setInputText(extracted.text);
  };

  const handleClearFile = () => {
    setActiveFile(null);
  };

  const handleClearAll = () => {
    setInputText('');
    setActiveFile(null);
  };

  const handleUseSample = () => {
    setInputText(SAMPLE_TEXTS[activeTask]);
    setActiveFile(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isProcessing) return;

    let lengthConfig = { minLength: 30, maxLength: 130 };
    if (summaryLength === 'short') {
      lengthConfig = { minLength: 20, maxLength: 60 };
    } else if (summaryLength === 'detailed') {
      lengthConfig = { minLength: 60, maxLength: 220 };
    }

    onRunTask({
      task: activeTask,
      modelId: selectedModel,
      text: inputText.trim(),
      options: lengthConfig,
      sourceFile: activeFile,
    });
  };

  const wordCount = inputText.trim() ? inputText.trim().split(/\s+/).length : 0;
  const charCount = inputText.length;

  return (
    <div className="space-y-6">
      {/* Task Tabs */}
      <div className="flex border-b border-slate-800 gap-2 sm:gap-4 overflow-x-auto pb-px">
        <button
          onClick={() => handleTaskChange('summarization')}
          className={`flex items-center gap-2 py-3 px-3 sm:px-4 text-xs sm:text-sm font-semibold border-b-2 transition-all cursor-pointer shrink-0 ${
            activeTask === 'summarization'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Ringkas Teks & Dokumen</span>
        </button>

        <button
          onClick={() => handleTaskChange('sentiment-analysis')}
          className={`flex items-center gap-2 py-3 px-3 sm:px-4 text-xs sm:text-sm font-semibold border-b-2 transition-all cursor-pointer shrink-0 ${
            activeTask === 'sentiment-analysis'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Smile className="w-4 h-4" />
          <span>Analisis Sentimen</span>
        </button>

        <button
          onClick={() => handleTaskChange('translation')}
          className={`flex items-center gap-2 py-3 px-3 sm:px-4 text-xs sm:text-sm font-semibold border-b-2 transition-all cursor-pointer shrink-0 ${
            activeTask === 'translation'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Languages className="w-4 h-4" />
          <span>Terjemahan (EN &rarr; ID)</span>
        </button>
      </div>

      {/* Main Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* File Upload Zone */}
        <FileDropzone
          onFileExtracted={handleFileExtracted}
          onClear={handleClearFile}
          activeFile={activeFile}
          disabled={isProcessing}
        />

        {/* Input Textarea Area */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden focus-within:border-indigo-500/80 transition-all shadow-lg">
          {/* Textarea Header Toolbar */}
          <div className="flex items-center justify-between px-4 py-2.5 bg-slate-950/60 border-b border-slate-800 text-xs text-slate-400">
            <span className="font-medium text-slate-300">
              {activeTask === 'summarization'
                ? 'Teks yang akan diringkas:'
                : activeTask === 'sentiment-analysis'
                ? 'Teks opini / kalimat review:'
                : 'Teks bahasa Inggris yang akan diterjemahkan:'}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleUseSample}
                disabled={isProcessing}
                className="hover:text-indigo-300 transition-colors cursor-pointer text-[11px] underline underline-offset-2"
              >
                Gunakan Contoh
              </button>
              {inputText && (
                <button
                  type="button"
                  onClick={handleClearAll}
                  disabled={isProcessing}
                  className="hover:text-rose-400 transition-colors cursor-pointer text-[11px]"
                >
                  Bersihkan
                </button>
              )}
            </div>
          </div>

          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={isProcessing}
            rows={7}
            placeholder={
              activeTask === 'summarization'
                ? 'Tempelkan artikel, esai, dokumen atau catatan di sini untuk diringkas otomatis...'
                : activeTask === 'sentiment-analysis'
                ? 'Ketik kalimat atau ulasan untuk mengecek kecenderungan nada emosi (positif/negatif)...'
                : 'Ketik atau tempel teks berbahasa Inggris di sini...'
            }
            className="w-full p-4 bg-transparent text-slate-100 placeholder-slate-500 focus:outline-none resize-y text-sm leading-relaxed"
          />

          {/* Textarea Footer Stats */}
          <div className="flex items-center justify-between px-4 py-2 bg-slate-950/40 border-t border-slate-800/80 text-[11px] text-slate-500">
            <div className="flex items-center gap-3">
              <span>{wordCount} kata</span>
              <span>•</span>
              <span>{charCount} karakter</span>
            </div>
            <span>100% diproses di browser lokal</span>
          </div>
        </div>

        {/* Options Row (Task Specific Controls) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-slate-900/40 border border-slate-800/60">
          {/* Model & Config Selector */}
          {activeTask === 'summarization' ? (
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-slate-400">Pilihan Model:</span>
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  disabled={isProcessing}
                  className="bg-slate-950 border border-slate-800 text-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-500 cursor-pointer text-xs"
                >
                  <option value="Xenova/distilbart-cnn-6-6">DistilBART (~80MB • Standar Akurat)</option>
                  <option value="Xenova/t5-small">T5 Small (~50MB • Ultra Ringan)</option>
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-slate-400">Panjang:</span>
                <div className="inline-flex rounded-lg bg-slate-950 border border-slate-800 p-0.5">
                  <button
                    type="button"
                    onClick={() => setSummaryLength('short')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                      summaryLength === 'short'
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Singkat
                  </button>
                  <button
                    type="button"
                    onClick={() => setSummaryLength('medium')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                      summaryLength === 'medium'
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Standar
                  </button>
                  <button
                    type="button"
                    onClick={() => setSummaryLength('detailed')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                      summaryLength === 'detailed'
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Mendalam
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-xs text-slate-400 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-indigo-400" />
              <span>Model aktif: <strong className="text-slate-200 font-mono">{selectedModel}</strong></span>
            </div>
          )}

          {/* Action CTA Button */}
          <button
            type="submit"
            disabled={!inputText.trim() || isProcessing}
            className="flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-xs sm:text-sm bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-600 hover:from-indigo-500 hover:to-indigo-500 text-white shadow-lg shadow-indigo-600/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer shrink-0"
          >
            {isProcessing ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Memproses Lokal...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-white" />
                <span>
                  {activeTask === 'summarization'
                    ? 'Buat Ringkasan'
                    : activeTask === 'sentiment-analysis'
                    ? 'Analisis Sentimen'
                    : 'Terjemahkan Teks'}
                </span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Results View */}
      {result && resultMeta && (
        <div className="pt-2 animate-fadeIn">
          <ResultCard
            task={resultMeta.task}
            result={result}
            durationMs={resultMeta.durationMs}
            originalText={resultMeta.originalText}
            onSaveToHistory={onSaveToHistory}
            isSaved={resultMeta.isSaved}
          />
        </div>
      )}
    </div>
  );
};
