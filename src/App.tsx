import { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { StatusIndicator } from './components/StatusIndicator';
import { Workbench } from './components/Workbench';
import { HistoryDrawer } from './components/HistoryDrawer';
import { PrivacyBanner } from './components/PrivacyBanner';
import { useWorker } from './hooks/useWorker';
import {
  summarizeTextInstantly,
  analyzeToneInstantly,
  translateTextInstantly,
} from './services/instantEngine';
import {
  saveNote,
  getAllNotes,
  deleteNote,
  togglePin,
  clearAllNotes,
  getStorageEstimate,
} from './services/storage';
import type { NoteItem, StorageInfo, TaskType, ProcessingEngine } from './types';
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
  const [activeEngine, setActiveEngine] = useState<ProcessingEngine>('instant');

  // Tema: 'dark' atau 'light'
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('pocketmind-theme');
      if (saved === 'light' || saved === 'dark') return saved;
      if (window.matchMedia('(prefers-color-scheme: light)').matches) return 'light';
    }
    return 'dark';
  });

  // Terapkan class tema pada elemen html
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.add('light');
      root.classList.remove('dark');
    }
    localStorage.setItem('pocketmind-theme', theme);
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Hasil eksekusi aktif
  const [activeResult, setActiveResult] = useState<any>(null);
  const [resultMeta, setResultMeta] = useState<{
    task: TaskType;
    engine: ProcessingEngine;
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

  // Jalankan pemrosesan teks
  const handleRunTask = async (params: {
    task: TaskType;
    engine: ProcessingEngine;
    modelId: string;
    text: string;
    options?: { minLength?: number; maxLength?: number; summaryMode?: 'short' | 'medium' | 'detailed' };
    sourceFile?: ExtractedFileResult | null;
  }) => {
    try {
      if (params.engine === 'instant') {
        // Mode Kilat (0 MB • Instan langsung di JavaScript)
        if (params.task === 'summarization') {
          const res = summarizeTextInstantly(params.text, params.options?.summaryMode || 'medium');
          setActiveResult(res);
          setResultMeta({
            task: params.task,
            engine: 'instant',
            durationMs: res.durationMs,
            originalText: params.text,
            isSaved: false,
            activeFile: params.sourceFile,
            modelId: 'instant-extractor',
          });
        } else if (params.task === 'sentiment-analysis') {
          const res = analyzeToneInstantly(params.text);
          setActiveResult(res);
          setResultMeta({
            task: params.task,
            engine: 'instant',
            durationMs: res.durationMs,
            originalText: params.text,
            isSaved: false,
            activeFile: params.sourceFile,
            modelId: 'instant-tone-lexicon',
          });
        } else if (params.task === 'translation') {
          const res = translateTextInstantly(params.text);
          setActiveResult(res);
          setResultMeta({
            task: params.task,
            engine: 'instant',
            durationMs: res.durationMs,
            originalText: params.text,
            isSaved: false,
            activeFile: params.sourceFile,
            modelId: 'instant-dictionary',
          });
        }
      } else {
        // Mode Komprehensif (Web Worker)
        const response = await runTask(
          params.task,
          params.modelId,
          params.text,
          params.options
        );

        setActiveResult(response.result);
        setResultMeta({
          task: params.task,
          engine: 'deep',
          durationMs: response.durationMs,
          originalText: params.text,
          isSaved: false,
          activeFile: params.sourceFile,
          modelId: params.modelId,
        });

        refreshStorage();
      }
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
      if (typeof activeResult === 'string') {
        resultText = activeResult;
      } else if (activeResult?.summary) {
        resultText = activeResult.summary;
      } else if (Array.isArray(activeResult)) {
        resultText = activeResult[0]?.summary_text || '';
      }
    } else if (resultMeta.task === 'sentiment-analysis') {
      if (activeResult?.dominant) {
        resultText = `${activeResult.dominant} (Positif: ${(activeResult.positiveScore * 100).toFixed(0)}%, Netral: ${(activeResult.neutralScore * 100).toFixed(0)}%, Kritis: ${(activeResult.negativeScore * 100).toFixed(0)}%)`;
        sentimentData = [
          { label: 'Positif / Apresiatif', score: activeResult.positiveScore },
          { label: 'Netral / Informatif', score: activeResult.neutralScore },
          { label: 'Kritis / Negatif', score: activeResult.negativeScore },
        ];
      } else if (Array.isArray(activeResult)) {
        sentimentData = activeResult;
        resultText = activeResult
          .map((item: any) => `${item.label}: ${(item.score * 100).toFixed(1)}%`)
          .join(', ');
      }
    } else if (resultMeta.task === 'translation') {
      if (typeof activeResult === 'string') {
        resultText = activeResult;
      } else if (activeResult?.translatedText) {
        resultText = activeResult.translatedText;
      } else if (Array.isArray(activeResult)) {
        resultText = activeResult[0]?.translation_text || '';
      }
    }

    const titleSnippet = resultMeta.activeFile?.fileName
      ? resultMeta.activeFile.fileName
      : resultMeta.originalText.slice(0, 48) + '...';

    const noteItem: NoteItem = {
      id: `${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      title: titleSnippet,
      task: resultMeta.task,
      engine: resultMeta.engine,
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
      rawResult = { summary: note.resultText };
    } else if (note.task === 'sentiment-analysis' && note.sentimentData) {
      rawResult = note.sentimentData;
    } else if (note.task === 'translation') {
      rawResult = { translatedText: note.resultText };
    }

    setActiveResult(rawResult);
    setResultMeta({
      task: note.task,
      engine: note.engine || 'instant',
      durationMs: note.durationMs || 0,
      originalText: note.originalText,
      isSaved: true,
      modelId: note.modelId,
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans selection:bg-indigo-500/30 transition-colors duration-200">
      {/* Top Navbar */}
      <Navbar
        isOnline={isOnline}
        storageInfo={storageInfo}
        historyCount={notes.length}
        onOpenHistory={() => setIsHistoryOpen(true)}
        canInstallPwa={canInstallPwa}
        onInstallPwa={handleInstallPwa}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Status & Engine Info */}
        <StatusIndicator modelStatus={modelStatus} activeEngine={activeEngine} />

        {/* Workbench */}
        <Workbench
          onRunTask={handleRunTask}
          isProcessing={
            activeEngine === 'deep' &&
            (modelStatus.state === 'loading' || modelStatus.state === 'processing')
          }
          result={activeResult}
          resultMeta={resultMeta}
          onSaveToHistory={handleSaveToHistory}
          activeEngine={activeEngine}
          onChangeEngine={setActiveEngine}
        />

        {/* Privacy & Architecture Explainer */}
        <PrivacyBanner />
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-900 bg-white/60 dark:bg-slate-950/60 py-6 text-center text-xs text-slate-500 transition-colors">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>
            <strong>PocketMind</strong> • Catatan & Pengolah Teks Mandiri di Browser
          </p>
          <p className="flex items-center gap-2">
            <span>Komputasi Lokal • IndexedDB • 100% Privat</span>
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
