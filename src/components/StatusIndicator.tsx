import React, { useEffect, useState } from 'react';
import { Cpu, CheckCircle2, AlertCircle, Loader2, Database } from 'lucide-react';
import type { ModelStatus } from '../types';

interface StatusIndicatorProps {
  modelStatus: ModelStatus;
  onPreloadModel?: () => void;
}

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({
  modelStatus,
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
    <div className="w-full bg-slate-900/60 border border-slate-800/80 rounded-2xl p-4 sm:p-5 backdrop-blur-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Status Text & Icon */}
        <div className="flex items-start sm:items-center gap-3">
          <div className="p-2.5 rounded-xl bg-slate-800 border border-slate-700/60 shrink-0">
            {isDownloading || isProcessing ? (
              <Loader2 className="w-5 h-5 text-indigo-400 animate-spin" />
            ) : isError ? (
              <AlertCircle className="w-5 h-5 text-rose-400" />
            ) : isReady ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            ) : (
              <Cpu className="w-5 h-5 text-slate-400" />
            )}
          </div>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-semibold text-slate-100">
                {isDownloading
                  ? 'Mengunduh & Menyimpan Model ke Cache'
                  : isProcessing
                  ? 'Menjalankan Inferensi Lokal'
                  : isError
                  ? 'Kendala Inferensi'
                  : isReady
                  ? 'Model Siap di Peramban'
                  : 'Status Mesin AI'}
              </span>

              {modelStatus.activeModel && (
                <span className="text-xs bg-slate-800 border border-slate-700 text-slate-300 px-2 py-0.5 rounded-md font-mono">
                  {modelStatus.activeModel.split('/').pop()}
                </span>
              )}
            </div>

            <p className="text-xs text-slate-400 mt-0.5">
              {modelStatus.message || 'Model akan diunduh sekali lalu berjalan sepenuhnya secara offline.'}
            </p>
          </div>
        </div>

        {/* Engine & Memory Badges */}
        <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
          {memoryUsage && (
            <div
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-mono bg-slate-950/60 border border-slate-800 text-slate-400"
              title="Estimasi Penggunaan JS Heap Memori Browser"
            >
              <Database className="w-3 h-3 text-slate-500" />
              <span>RAM: {memoryUsage}</span>
            </div>
          )}

          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-slate-950/60 border border-slate-800 text-indigo-300">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse"></span>
            <span>WebGPU / WASM Worker</span>
          </div>
        </div>
      </div>

      {/* Progress Bar (Visible when downloading) */}
      {isDownloading && (
        <div className="mt-4 pt-3 border-t border-slate-800/80">
          <div className="flex justify-between items-center text-xs text-slate-400 mb-1.5">
            <span className="truncate max-w-[70%]" title={modelStatus.currentFile}>
              {modelStatus.currentFile ? `File: ${modelStatus.currentFile}` : 'Mengunduh bobot ONNX...'}
            </span>
            <span className="font-mono font-medium text-indigo-300">
              {modelStatus.loadedBytes && modelStatus.totalBytes ? (
                <>
                  {formatBytes(modelStatus.loadedBytes)} / {formatBytes(modelStatus.totalBytes)} ({modelStatus.progressPercent}%)
                </>
              ) : (
                `${modelStatus.progressPercent}%`
              )}
            </span>
          </div>

          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-400 rounded-full transition-all duration-300 ease-out"
              style={{ width: `${Math.max(4, modelStatus.progressPercent)}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-500 mt-1.5 italic">
            *Pengunduhan hanya dilakukan 1x. Setelah selesai, model disimpan permanen di Cache Storage browser dan dapat dipakai saat koneksi mati total.
          </p>
        </div>
      )}
    </div>
  );
};
