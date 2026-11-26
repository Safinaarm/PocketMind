import { useState, useEffect, useRef, useCallback } from 'react';
import type { TaskType, ModelStatus, DownloadProgress } from '../types';

export interface RunTaskOptions {
  minLength?: number;
  maxLength?: number;
}

export function useWorker() {
  const workerRef = useRef<Worker | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [modelStatus, setModelStatus] = useState<ModelStatus>({
    state: 'idle',
    message: 'Siap digunakan',
    progressPercent: 0,
  });

  const pendingRequests = useRef<
    Map<string, { resolve: (val: any) => void; reject: (err: any) => void }>
  >(new Map());

  // Inisialisasi Web Worker
  useEffect(() => {
    const worker = new Worker(new URL('../worker.ts', import.meta.url), {
      type: 'module',
    });
    workerRef.current = worker;

    worker.onmessage = (e: MessageEvent) => {
      const { type, payload } = e.data;

      if (type === 'PONG') {
        setIsReady(true);
      }

      if (type === 'STATUS') {
        setModelStatus((prev) => ({
          ...prev,
          state: payload.status,
          message: payload.message,
          activeModel: payload.modelId || prev.activeModel,
        }));
      }

      if (type === 'DOWNLOAD_PROGRESS') {
        const prog = payload as DownloadProgress;
        const percent = prog.progress ? Math.round(prog.progress) : 0;

        setModelStatus((prev) => ({
          ...prev,
          state: 'loading',
          progressPercent: percent,
          currentFile: prog.file,
          loadedBytes: prog.loaded,
          totalBytes: prog.total,
          message: `Mengunduh ${prog.file || 'komponen model'}... ${percent}%`,
          activeModel: prog.modelId || prev.activeModel,
        }));
      }

      if (type === 'RESULT') {
        const { id, result, durationMs, modelId, task } = payload;
        const pending = pendingRequests.current.get(id);
        if (pending) {
          pending.resolve({ result, durationMs, modelId, task });
          pendingRequests.current.delete(id);
        }

        setModelStatus((prev) => ({
          ...prev,
          state: 'ready',
          message: `Selesai dalam ${(durationMs / 1000).toFixed(2)} detik`,
          progressPercent: 100,
        }));
      }

      if (type === 'ERROR') {
        const { id, error, modelId } = payload;
        if (id && pendingRequests.current.has(id)) {
          const pending = pendingRequests.current.get(id);
          pending?.reject(new Error(error));
          pendingRequests.current.delete(id);
        }

        setModelStatus((prev) => ({
          ...prev,
          state: 'error',
          message: error || 'Terjadi kesalahan sistem',
          activeModel: modelId || prev.activeModel,
        }));
      }
    };

    worker.postMessage({ type: 'PING' });

    return () => {
      worker.terminate();
      workerRef.current = null;
    };
  }, []);

  const preloadModel = useCallback((task: TaskType, modelId: string) => {
    if (!workerRef.current) return;
    setModelStatus({
      state: 'loading',
      message: `Mempersiapkan model ${modelId}...`,
      progressPercent: 0,
      activeModel: modelId,
    });
    workerRef.current.postMessage({
      type: 'LOAD_MODEL',
      payload: { task, modelId },
    });
  }, []);

  const runTask = useCallback(
    async (task: TaskType, modelId: string, text: string, options?: RunTaskOptions) => {
      if (!workerRef.current) {
        throw new Error('Web Worker belum siap');
      }

      const id = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

      return new Promise<{
        result: any;
        durationMs: number;
        modelId: string;
        task: string;
      }>((resolve, reject) => {
        pendingRequests.current.set(id, { resolve, reject });

        setModelStatus((prev) => ({
          ...prev,
          state: 'processing',
          message: 'Memproses teks langsung di peramban...',
          activeModel: modelId,
        }));

        workerRef.current?.postMessage({
          type: 'RUN_TASK',
          payload: {
            id,
            task,
            modelId,
            text,
            options,
          },
        });
      });
    },
    []
  );

  return {
    isReady,
    modelStatus,
    runTask,
    preloadModel,
  };
}
