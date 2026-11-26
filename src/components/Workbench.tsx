import React, { useState } from 'react';
import {
  FileText,
  Smile,
  Languages,
  Play,
  Zap,
  SlidersHorizontal,
} from 'lucide-react';
import type { TaskType, ProcessingEngine } from '../types';
import { FileDropzone } from './FileDropzone';
import { ResultCard } from './ResultCard';
import type { ExtractedFileResult } from '../services/fileExtractor';

interface WorkbenchProps {
  onRunTask: (params: {
    task: TaskType;
    engine: ProcessingEngine;
    modelId: string;
    text: string;
    options?: { minLength?: number; maxLength?: number; summaryMode?: 'short' | 'medium' | 'detailed' };
    sourceFile?: ExtractedFileResult | null;
  }) => Promise<void>;
  isProcessing: boolean;
  result: any;
  resultMeta?: {
    task: TaskType;
    durationMs: number;
    originalText: string;
    isSaved: boolean;
    engine?: ProcessingEngine;
  } | null;
  onSaveToHistory: () => Promise<void>;
  activeEngine: ProcessingEngine;
  onChangeEngine: (engine: ProcessingEngine) => void;
}

// Contoh teks artikel untuk uji coba cepat 1-klik
const SAMPLE_TEXTS: Record<TaskType, string> = {
  summarization:
    'Pengolahan dokumen secara lokal di peramban web menjadi solusi penting untuk menjaga privasi digital. Dengan mengeksekusi algoritma pemrosesan langsung di dalam memori perangkat pengguna, kita tidak perlu lagi mengirimkan dokumen rahasia atau catatan pribadi ke server eksternal. Pendekatan ini menghilangkan risiko kebocoran data pribadi pada dokumen penting, sekaligus memungkinkan aplikasi bekerja secara penuh saat koneksi internet terputus. Ditambah dengan teknologi Progressive Web App dan database lokal di peramban, pengguna dapat menikmati pengolah teks yang mandiri dan portabel ke mana saja.',
  'sentiment-analysis':
    'Saya sangat puas menggunakan alat ini karena teks saya diproses sangat cepat tanpa perlu menunggu unduhan lama. Tampilannya bersih, mudah dipahami, dan bekerja dengan baik saat tidak ada sinyal internet.',
  translation:
    'Text processing running entirely inside the web browser protects personal privacy. No server costs, no API keys, and total offline capability.',
};

export const Workbench: React.FC<WorkbenchProps> = ({
  onRunTask,
  isProcessing,
  result,
  resultMeta,
  onSaveToHistory,
  activeEngine,
  onChangeEngine,
}) => {
  const [activeTask, setActiveTask] = useState<TaskType>('summarization');
  const [inputText, setInputText] = useState('');
  const [summaryLength, setSummaryLength] = useState<'short' | 'medium' | 'detailed'>('medium');
  const [activeFile, setActiveFile] = useState<ExtractedFileResult | null>(null);

  const handleTaskChange = (task: TaskType) => {
    setActiveTask(task);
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

    onRunTask({
      task: activeTask,
      engine: activeEngine,
      modelId: activeEngine === 'instant' ? 'instant-local-engine' : 'Xenova/distilbart-cnn-6-6',
      text: inputText.trim(),
      options: {
        summaryMode: summaryLength,
        minLength: summaryLength === 'short' ? 20 : summaryLength === 'detailed' ? 60 : 35,
        maxLength: summaryLength === 'short' ? 60 : summaryLength === 'detailed' ? 220 : 130,
      },
      sourceFile: activeFile,
    });
  };

  const wordCount = inputText.trim() ? inputText.trim().split(/\s+/).length : 0;
  const charCount = inputText.length;

  return (
    <div className="space-y-6">
      {/* Mode Selector (Kilat vs Komprehensif) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">Mode Pemrosesan:</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onChangeEngine('instant')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              activeEngine === 'instant'
                ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/30 font-semibold'
                : 'bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 border border-slate-200 dark:border-slate-800'
            }`}
            title="Sangat cepat, 0 MB unduhan, langsung berjalan di memori"
          >
            <Zap className="w-3.5 h-3.5 text-emerald-300" />
            <span>Mode Kilat (0 MB • Langsung)</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeEngine('deep')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              activeEngine === 'deep'
                ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30 font-semibold'
                : 'bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 border border-slate-200 dark:border-slate-800'
            }`}
            title="Menggunakan model komprehensif (memerlukan unduhan berkas tambahan sekali)"
          >
            <span>Mode Komprehensif</span>
          </button>
        </div>
      </div>

      {/* Task Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-2 sm:gap-4 overflow-x-auto pb-px transition-colors">
        <button
          onClick={() => handleTaskChange('summarization')}
          className={`flex items-center gap-2 py-3 px-3 sm:px-4 text-xs sm:text-sm font-semibold border-b-2 transition-all cursor-pointer shrink-0 ${
            activeTask === 'summarization'
              ? 'border-indigo-600 dark:border-indigo-500 text-indigo-600 dark:text-indigo-400'
              : 'border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Ringkas Teks & Dokumen</span>
        </button>

        <button
          onClick={() => handleTaskChange('sentiment-analysis')}
          className={`flex items-center gap-2 py-3 px-3 sm:px-4 text-xs sm:text-sm font-semibold border-b-2 transition-all cursor-pointer shrink-0 ${
            activeTask === 'sentiment-analysis'
              ? 'border-indigo-600 dark:border-indigo-500 text-indigo-600 dark:text-indigo-400'
              : 'border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          <Smile className="w-4 h-4" />
          <span>Analisis Nada Tulisan</span>
        </button>

        <button
          onClick={() => handleTaskChange('translation')}
          className={`flex items-center gap-2 py-3 px-3 sm:px-4 text-xs sm:text-sm font-semibold border-b-2 transition-all cursor-pointer shrink-0 ${
            activeTask === 'translation'
              ? 'border-indigo-600 dark:border-indigo-500 text-indigo-600 dark:text-indigo-400'
              : 'border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          <Languages className="w-4 h-4" />
          <span>Terjemahan Cepat (EN &rarr; ID)</span>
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
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden focus-within:border-indigo-500 dark:focus-within:border-indigo-500/80 transition-all shadow-sm">
          {/* Textarea Header Toolbar */}
          <div className="flex items-center justify-between px-4 py-2.5 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 transition-colors">
            <span className="font-medium text-slate-700 dark:text-slate-300">
              {activeTask === 'summarization'
                ? 'Teks yang akan diringkas:'
                : activeTask === 'sentiment-analysis'
                ? 'Teks opini atau paragraf tulisan:'
                : 'Teks bahasa Inggris yang akan diterjemahkan:'}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleUseSample}
                disabled={isProcessing}
                className="hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors cursor-pointer text-[11px] underline underline-offset-2"
              >
                Gunakan Contoh
              </button>
              {inputText && (
                <button
                  type="button"
                  onClick={handleClearAll}
                  disabled={isProcessing}
                  className="hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer text-[11px]"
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
                ? 'Ketik kalimat atau ulasan untuk mengecek kecenderungan nada positif atau kritis...'
                : 'Ketik atau tempel teks berbahasa Inggris di sini untuk diterjemahkan seketika...'
            }
            className="w-full p-4 bg-transparent text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none resize-y text-sm leading-relaxed"
          />

          {/* Textarea Footer Stats */}
          <div className="flex items-center justify-between px-4 py-2 bg-slate-50/60 dark:bg-slate-950/40 border-t border-slate-200 dark:border-slate-800/80 text-[11px] text-slate-500 transition-colors">
            <div className="flex items-center gap-3">
              <span>{wordCount} kata</span>
              <span>•</span>
              <span>{charCount} karakter</span>
            </div>
            <span>Diproses langsung di memori peramban Anda</span>
          </div>
        </div>

        {/* Options Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-white/70 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/60 shadow-sm transition-colors">
          {/* Task Specific Controls */}
          {activeTask === 'summarization' ? (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-600 dark:text-slate-400">Tingkat Ringkasan:</span>
              <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-0.5 transition-colors">
                <button
                  type="button"
                  onClick={() => setSummaryLength('short')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                    summaryLength === 'short'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Singkat
                </button>
                <button
                  type="button"
                  onClick={() => setSummaryLength('medium')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                    summaryLength === 'medium'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Standar
                </button>
                <button
                  type="button"
                  onClick={() => setSummaryLength('detailed')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                    summaryLength === 'detailed'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Mendalam
                </button>
              </div>
            </div>
          ) : (
            <div className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400"></span>
              <span>
                {activeTask === 'translation'
                  ? 'Kamus frasa & kosakata terintegrasi (Langsung)'
                  : 'Leksikon evaluasi nada kalimat (Instan)'}
              </span>
            </div>
          )}

          {/* Action CTA Button */}
          <button
            type="submit"
            disabled={!inputText.trim() || isProcessing}
            className="flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-xs sm:text-sm bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-600 hover:from-indigo-500 hover:to-indigo-500 text-white shadow-md shadow-indigo-600/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer shrink-0"
          >
            {isProcessing ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Memproses Teks...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-white" />
                <span>
                  {activeTask === 'summarization'
                    ? 'Ringkas Sekarang'
                    : activeTask === 'sentiment-analysis'
                    ? 'Periksa Nada Tulisan'
                    : 'Terjemahkan Sekarang'}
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
            engine={resultMeta.engine}
          />
        </div>
      )}
    </div>
  );
};
