import { pipeline, env } from '@huggingface/transformers';

// Pastikan model disimpan di browser cache (Cache API) dan tidak memakai model lokal file system
env.allowLocalModels = false;
env.useBrowserCache = true;

// Definisi model yang didukung
export const MODELS = {
  summarization_fast: 'Xenova/distilbart-cnn-6-6',
  summarization_small: 'Xenova/t5-small',
  sentiment: 'Xenova/distilbert-base-uncased-finetuned-sst-2-english',
  translation_en_id: 'Xenova/opus-mt-en-id',
} as const;

export type SupportedModelKey = keyof typeof MODELS;

// Pipeline singleton cache
class PipelineSingleton {
  static instances: Record<string, any> = {};

  static async getInstance(task: any, modelId: string, progress_callback?: (data: any) => void) {
    const key = `${task}:${modelId}`;
    if (!this.instances[key]) {
      // Periksa apakah WebGPU didukung di lingkungan worker
      let device: 'webgpu' | 'wasm' = 'wasm';
      if (typeof navigator !== 'undefined' && 'gpu' in navigator) {
        try {
          const adapter = await (navigator as any).gpu?.requestAdapter();
          if (adapter) {
            device = 'webgpu';
          }
        } catch {
          device = 'wasm';
        }
      }

      this.instances[key] = await pipeline(task, modelId, {
        progress_callback,
        device,
      });
    }
    return this.instances[key];
  }
}

// Handler pesan dari main thread
self.addEventListener('message', async (e: MessageEvent) => {
  const { type, payload } = e.data;

  if (type === 'PING') {
    self.postMessage({ type: 'PONG' });
    return;
  }

  if (type === 'LOAD_MODEL') {
    const { task, modelId } = payload;
    try {
      self.postMessage({
        type: 'STATUS',
        payload: { status: 'loading', modelId, message: `Memuat model ${modelId}...` },
      });

      await PipelineSingleton.getInstance(task, modelId, (progress) => {
        self.postMessage({
          type: 'DOWNLOAD_PROGRESS',
          payload: {
            ...progress,
            modelId,
          },
        });
      });

      self.postMessage({
        type: 'STATUS',
        payload: { status: 'ready', modelId, message: `Model ${modelId} siap digunakan!` },
      });
    } catch (err: any) {
      self.postMessage({
        type: 'ERROR',
        payload: { error: err?.message || 'Gagal memuat model', modelId },
      });
    }
    return;
  }

  if (type === 'RUN_TASK') {
    const { id, task, modelId, text, options } = payload;
    const startTime = performance.now();

    try {
      const pipe = await PipelineSingleton.getInstance(task, modelId, (progress) => {
        self.postMessage({
          type: 'DOWNLOAD_PROGRESS',
          payload: { ...progress, modelId },
        });
      });

      self.postMessage({
        type: 'STATUS',
        payload: { status: 'processing', message: 'Sedang memproses teks di browser...' },
      });

      let result: any;
      if (task === 'summarization') {
        const minLength = options?.minLength ?? 30;
        const maxLength = options?.maxLength ?? 130;
        result = await pipe(text, {
          max_new_tokens: maxLength,
          min_new_tokens: minLength,
          temperature: 0.7,
        });
      } else if (task === 'sentiment-analysis' || task === 'text-classification') {
        result = await pipe(text);
      } else if (task === 'translation') {
        result = await pipe(text, {
          max_length: 256,
        });
      } else {
        result = await pipe(text);
      }

      const durationMs = Math.round(performance.now() - startTime);

      self.postMessage({
        type: 'RESULT',
        payload: {
          id,
          task,
          modelId,
          result,
          durationMs,
        },
      });
    } catch (err: any) {
      self.postMessage({
        type: 'ERROR',
        payload: {
          id,
          error: err?.message || 'Terjadi kesalahan saat inferensi teks.',
        },
      });
    }
  }
});
