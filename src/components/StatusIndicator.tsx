import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, Loader2, Database, Zap } from 'lucide-react';
import type { ModelStatus } from '../types';

interface StatusIndicatorProps {
  modelStatus: ModelStatus;
  activeEngine?: 'instant' | 'deep';
}

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({
  modelStatus,
  activeEngine = 'instant',
}) => {
  const [memoryUsage, setMemoryUsage] = useState<string | null>(null);

  useEffect(() => {
    const updateMemory = () => {
      if (typeof window !== 'undefined' && (performance as any).memory) {
        const memory = (performance as any).memory;
        const usedMB = (memory.usedJSHeapSize / (1024 * 1024)).toFixed(0);
        const limitMB = (memory.jsHeapSizeLimit / (1024 * 1024)).toFixed(0);
        setMemoryUsage(`${usedMB} MB / ${limitMB} MB`);
      }
    };

    updateMemory();
    const interval = setInterval(updateMemory, 4000);
    return () => clearInterval(interval);
  }, []);

  const formatBytes = (bytes?: number) => {
    if (!bytes) return '';
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(1)} MB`;
  };

  const isDownloading = modelStatus.state === 'loading';
  const isProcessing = modelStatus.state === 'processing';
  const isError = modelStatus.state === 'error';
  const isReady = modelStatus.state === 'ready';

  return (
    <div className="w-full bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-4 sm:p-5 shadow-sm backdrop-blur-sm transition-colors">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Status Text & Icon */}
        <div className="flex items-start sm:items-center gap-3">
          <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 shrink-0 transition-colors">
            {isDownloading || isProcessing ? (
              <Loader2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400 animate-spin" />
            ) : isError ? (
              <AlertCircle className="w-5 h-5 text-rose-500 dark:text-rose-400" />
            ) : isReady || activeEngine === 'instant' ? (
              <Zap className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            )}
          </div>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 transition-colors">
                {activeEngine === 'instant'
                  ? 'Mode Kilat Aktif (0 MB • Instan di Memori)'
                  : isDownloading
                  ? 'Menyiapkan Komponen Tambahan'
                  : isProcessing
                  ? 'Memproses Teks di Perangkat'
                  : isError
                  ? 'Kendala Pemrosesan'
                  : 'Sistem Siap'}
              </span>

              <span className="text-xs bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded-md font-mono transition-colors">
                {activeEngine === 'instant' ? 'Eksekusi Langsung' : 'Mode Komprehensif'}
              </span>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 transition-colors">
              {activeEngine === 'instant'
                ? 'Hasil diproses seketika dalam beberapa milidetik tanpa unduhan berkas besar.'
                : modelStatus.message || 'Komponen disimpan di cache lokal peramban Anda.'}
            </p>
          </div>
        </div>

        {/* Engine & Memory Badges */}
        <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
          {memoryUsage && (
            <div
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-mono bg-slate-100 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 transition-colors"
              title="Penggunaan Memori JS Heap Browser"
            >
              <Database className="w-3 h-3 text-slate-500" />
              <span>RAM: {memoryUsage}</span>
            </div>
          )}

          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-emerald-50 dark:bg-slate-950/60 border border-emerald-200 dark:border-slate-800 text-emerald-700 dark:text-emerald-300 transition-colors">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400"></span>
            <span>Komputasi Lokal</span>
          </div>
        </div>
      </div>

      {/* Progress Bar (Visible when downloading neural model components) */}
      {isDownloading && activeEngine === 'deep' && (
        <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800/80">
          <div className="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400 mb-1.5">
            <span className="truncate max-w-[70%]" title={modelStatus.currentFile}>
              {modelStatus.currentFile ? `Berkas: ${modelStatus.currentFile}` : 'Menyiapkan berkas lokal...'}
            </span>
            <span className="font-mono font-medium text-indigo-600 dark:text-indigo-300">
              {modelStatus.loadedBytes && modelStatus.totalBytes ? (
                <>
                  {formatBytes(modelStatus.loadedBytes)} / {formatBytes(modelStatus.totalBytes)} ({modelStatus.progressPercent}%)
                </>
              ) : (
                `${modelStatus.progressPercent}%`
              )}
            </span>
          </div>

          <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-400 rounded-full transition-all duration-300 ease-out"
              style={{ width: `${Math.max(4, modelStatus.progressPercent)}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
