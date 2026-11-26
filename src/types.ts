export type TaskType = 'summarization' | 'sentiment-analysis' | 'translation';
export type ProcessingEngine = 'instant' | 'deep';

export interface NoteItem {
  id: string;
  title: string;
  task: TaskType;
  engine: ProcessingEngine;
  modelId: string;
  originalText: string;
  resultText: string;
  sentimentData?: {
    label: string;
    score: number;
  }[];
  createdAt: number;
  sourceType: 'text' | 'file-txt' | 'file-pdf';
  sourceFileName?: string;
  wordCount: number;
  charCount: number;
  durationMs?: number;
  pinned?: boolean;
}

export interface DownloadProgress {
  status: 'initiate' | 'download' | 'progress' | 'done' | 'ready';
  file?: string;
  progress?: number;
  loaded?: number;
  total?: number;
  modelId?: string;
}

export interface ModelStatus {
  state: 'idle' | 'loading' | 'ready' | 'processing' | 'error';
  message: string;
  activeModel?: string;
  progressPercent: number;
  currentFile?: string;
  loadedBytes?: number;
  totalBytes?: number;
}

export interface StorageInfo {
  usage: number; // in bytes
  quota: number; // in bytes
  usageFormatted: string;
  quotaFormatted: string;
  percent: number;
}
