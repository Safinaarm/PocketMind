import { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { StatusIndicator } from './components/StatusIndicator';
import { Workbench } from './components/Workbench';
import { HistoryDrawer } from './components/HistoryDrawer';
import { PrivacyBanner } from './components/PrivacyBanner';
import { useWorker } from './hooks/useWorker';
import {
  saveNote,
  getAllNotes,
  deleteNote,
  togglePin,
  clearAllNotes,
  getStorageEstimate,
} from './services/storage';
import type { NoteItem, StorageInfo, TaskType } from './types';
import type { ExtractedFileResult } from './services/fileExtractor';

export function App() {
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [storageInfo, setStorageInfo] = useState<StorageInfo | null>(null);
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [canInstallPwa, setCanInstallPwa] = useState(false);

  // Hasil eksekusi aktif
  const [activeResult, setActiveResult] = useState<any>(null);
  const [resultMeta, setResultMeta] = useState<{
    task: TaskType;
    durationMs: number;
    originalText: string;
    isSaved: boolean;
    activeFile?: ExtractedFileResult | null;
    modelId: string;
  } | null>(null);

  const { modelStatus, runTask } = useWorker();

  // Monitor status online / offline
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Monitor estimasi penyimpanan (Cache Storage & IndexedDB)
  const refreshStorage = useCallback(async () => {
    const estimate = await getStorageEstimate();
    setStorageInfo(estimate);
  }, []);

  useEffect(() => {
    refreshStorage();
    const interval = setInterval(refreshStorage, 10000);
    return () => clearInterval(interval);
  }, [refreshStorage]);

  // Muat riwayat dari IndexedDB saat pertama kali dibuka
  const loadNotes = useCallback(async () => {
    try {
      const data = await getAllNotes();
      setNotes(data);
    } catch (err) {
      console.error('Gagal memuat catatan dari IndexedDB:', err);
    }
  }, []);

  useEffect(() => {
    loadNotes();
  }, [loadNotes]);

  // Listener event PWA instalasi
  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setCanInstallPwa(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallPwa = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setCanInstallPwa(false);
      setDeferredPrompt(null);
    }
  };

  // Jalankan pemrosesan teks dengan Web Worker
  const handleRunTask = async (params: {
    task: TaskType;
    modelId: string;
    text: string;
    options?: { minLength?: number; maxLength?: number };
    sourceFile?: ExtractedFileResult | null;
  }) => {
    try {
      const response = await runTask(
        params.task,
        params.modelId,
        params.text,
        params.options
      );

      setActiveResult(response.result);
      setResultMeta({
        task: params.task,
        durationMs: response.durationMs,
        originalText: params.text,
        isSaved: false,
        activeFile: params.sourceFile,
        modelId: params.modelId,
      });

      // Segarkan info penyimpanan karena model mungkin baru di-cache
      refreshStorage();
    } catch (err: any) {
      console.error('Error saat menjalankan task:', err);
    }
  };

  // Simpan hasil ke IndexedDB
  const handleSaveToHistory = async () => {
    if (!resultMeta || !activeResult) return;

    let resultText = '';
    let sentimentData: { label: string; score: number }[] | undefined;

    if (resultMeta.task === 'summarization') {
      resultText = Array.isArray(activeResult)
        ? activeResult[0]?.summary_text || ''
        : String(activeResult);
    } else if (resultMeta.task === 'sentiment-analysis') {
      if (Array.isArray(activeResult)) {
        sentimentData = activeResult;
        resultText = activeResult
          .map((item: any) => `${item.label}: ${(item.score * 100).toFixed(1)}%`)
          .join(', ');
      } else {
        resultText = String(activeResult);
      }
    } else if (resultMeta.task === 'translation') {
      resultText = Array.isArray(activeResult)
        ? activeResult[0]?.translation_text || ''
        : String(activeResult);
    }

    const titleSnippet = resultMeta.activeFile?.fileName
      ? resultMeta.activeFile.fileName
      : resultMeta.originalText.slice(0, 48) + '...';

    const noteItem: NoteItem = {
      id: `${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      title: titleSnippet,
      task: resultMeta.task,
      modelId: resultMeta.modelId,
      originalText: resultMeta.originalText,
      resultText,
      sentimentData,
      createdAt: Date.now(),
      sourceType: resultMeta.activeFile?.fileType === 'pdf' ? 'file-pdf' : 'text',
      sourceFileName: resultMeta.activeFile?.fileName,
      wordCount: resultMeta.originalText.split(/\s+/).length,
      charCount: resultMeta.originalText.length,
      durationMs: resultMeta.durationMs,
      pinned: false,
    };

    await saveNote(noteItem);
    await loadNotes();
    setResultMeta((prev) => (prev ? { ...prev, isSaved: true } : null));
  };

  const handleDeleteNote = async (id: string) => {
    await deleteNote(id);
    await loadNotes();
  };

  const handleTogglePin = async (id: string) => {
    await togglePin(id);
    await loadNotes();
  };

  const handleClearAllNotes = async () => {
    await clearAllNotes();
    await loadNotes();
  };

  const handleSelectNote = (note: NoteItem) => {
    let rawResult: any = note.resultText;
    if (note.task === 'summarization') {
      rawResult = [{ summary_text: note.resultText }];
    } else if (note.task === 'sentiment-analysis' && note.sentimentData) {
      rawResult = note.sentimentData;
    } else if (note.task === 'translation') {
      rawResult = [{ translation_text: note.resultText }];
    }

    setActiveResult(rawResult);
    setResultMeta({
      task: note.task,
      durationMs: note.durationMs || 0,
      originalText: note.originalText,
      isSaved: true,
      modelId: note.modelId,
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500/30">
      {/* Top Navbar */}
      <Navbar
        isOnline={isOnline}
        storageInfo={storageInfo}
        historyCount={notes.length}
        onOpenHistory={() => setIsHistoryOpen(true)}
        canInstallPwa={canInstallPwa}
        onInstallPwa={handleInstallPwa}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Status & Engine Info */}
        <StatusIndicator modelStatus={modelStatus} />

        {/* Workbench */}
        <Workbench
          onRunTask={handleRunTask}
          isProcessing={modelStatus.state === 'loading' || modelStatus.state === 'processing'}
          result={activeResult}
          resultMeta={resultMeta}
          onSaveToHistory={handleSaveToHistory}
        />

        {/* Privacy & Architecture Explainer */}
        <PrivacyBanner />
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/60 py-6 text-center text-xs text-slate-500">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>
            <strong>PocketMind</strong> • Asisten Teks AI Berbasis Browser Tanpa Server
          </p>
          <p className="flex items-center gap-2">
            <span>Didukung Transformers.js • ONNX Runtime • IndexedDB</span>
          </p>
        </div>
      </footer>

      {/* History Slide-over Drawer */}
      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        notes={notes}
        onDeleteNote={handleDeleteNote}
        onTogglePin={handleTogglePin}
        onClearAll={handleClearAllNotes}
        onSelectNote={handleSelectNote}
      />
    </div>
  );
}

export default App;
