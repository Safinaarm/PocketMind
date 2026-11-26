import React, { useState } from 'react';
import {
  Copy,
  Check,
  Bookmark,
  BookmarkCheck,
  Download,
  Volume2,
  VolumeX,
  Clock,
  Sparkles,
  Smile,
  Frown,
  Meh,
  Zap,
} from 'lucide-react';
import type { TaskType, ProcessingEngine } from '../types';

interface ResultCardProps {
  task: TaskType;
  result: any;
  durationMs?: number;
  originalText: string;
  onSaveToHistory: () => Promise<void>;
  isSaved?: boolean;
  engine?: ProcessingEngine;
}

export const ResultCard: React.FC<ResultCardProps> = ({
  task,
  result,
  durationMs,
  originalText,
  onSaveToHistory,
  isSaved = false,
  engine = 'instant',
}) => {
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Parsing result text
  let outputText = '';
  let sentimentScore: { label: string; score: number }[] = [];

  if (task === 'summarization') {
    if (typeof result === 'string') {
      outputText = result;
    } else if (result?.summary) {
      outputText = result.summary;
    } else if (Array.isArray(result) && result[0]?.summary_text) {
      outputText = result[0].summary_text;
    } else {
      outputText = JSON.stringify(result, null, 2);
    }
  } else if (task === 'sentiment-analysis') {
    if (result?.dominant) {
      sentimentScore = [
        { label: 'Positif / Apresiatif', score: result.positiveScore },
        { label: 'Netral / Informatif', score: result.neutralScore },
        { label: 'Kritis / Negatif', score: result.negativeScore },
      ];
      outputText = `Kecenderungan nada: ${result.dominant}`;
    } else if (Array.isArray(result)) {
      sentimentScore = result.map((item: any) => ({
        label: item.label,
        score: typeof item.score === 'number' ? item.score : parseFloat(item.score) || 0,
      }));
      sentimentScore.sort((a, b) => b.score - a.score);
      const top = sentimentScore[0];
      outputText = `Nada terdeteksi: ${top.label} (${(top.score * 100).toFixed(1)}% keyakinan)`;
    } else {
      outputText = JSON.stringify(result);
    }
  } else if (task === 'translation') {
    if (typeof result === 'string') {
      outputText = result;
    } else if (result?.translatedText) {
      outputText = result.translatedText;
    } else if (Array.isArray(result) && result[0]?.translation_text) {
      outputText = result[0].translation_text;
    } else {
      outputText = JSON.stringify(result, null, 2);
    }
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(outputText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  const handleDownload = () => {
    const title = task === 'summarization' ? 'ringkasan' : task === 'translation' ? 'terjemahan' : 'analisis';
    const blob = new Blob(
      [
        `# PocketMind - Hasil ${title}\n`,
        `Tanggal: ${new Date().toLocaleString('id-ID')}\n\n`,
        `## Hasil:\n${outputText}\n\n`,
        `---\n## Teks Asli:\n${originalText}\n`,
      ],
      { type: 'text/markdown;charset=utf-8' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pocketmind-${title}-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleToggleSpeech = () => {
    if (!('speechSynthesis' in window)) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    } else {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(outputText);
      utterance.lang = 'id-ID';
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
      setIsSpeaking(true);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-md relative overflow-hidden transition-colors">
      {/* Header bar */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 mb-4 gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400">
            <Sparkles className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {task === 'summarization'
              ? 'Hasil Ringkasan Teks'
              : task === 'sentiment-analysis'
              ? 'Hasil Pemeriksaan Nada Tulisan'
              : 'Hasil Terjemahan Bahasa'}
          </h3>

          {durationMs !== undefined && (
            <span className="flex items-center gap-1 text-[11px] font-mono text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
              {engine === 'instant' ? (
                <>
                  <Zap className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                  <span>{durationMs} ms (Instan)</span>
                </>
              ) : (
                <>
                  <Clock className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                  <span>{(durationMs / 1000).toFixed(2)} dtk</span>
                </>
              )}
            </span>
          )}
        </div>

        {/* Toolbar */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={handleToggleSpeech}
            className={`p-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
              isSpeaking
                ? 'bg-indigo-600 border-indigo-500 text-white animate-pulse'
                : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
            }`}
            title={isSpeaking ? 'Hentikan Pembacaan Suara' : 'Bacakan Hasil'}
          >
            {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
            title="Salin hasil ke clipboard"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span className="text-emerald-600 dark:text-emerald-400">Tersalin</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" />
                <span>Salin</span>
              </>
            )}
          </button>

          <button
            onClick={onSaveToHistory}
            disabled={isSaved}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              isSaved
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300 cursor-default'
                : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer'
            }`}
            title="Simpan ke Catatan Lokal (IndexedDB)"
          >
            {isSaved ? (
              <>
                <BookmarkCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Tersimpan</span>
              </>
            ) : (
              <>
                <Bookmark className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" />
                <span>Simpan</span>
              </>
            )}
          </button>

          <button
            onClick={handleDownload}
            className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
            title="Unduh sebagai Markdown (.md)"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main output */}
      {task === 'sentiment-analysis' && sentimentScore.length > 0 ? (
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 transition-colors">
            {sentimentScore[0].label.includes('Positif') || sentimentScore[0].label.toUpperCase().includes('POS') ? (
              <div className="p-3 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                <Smile className="w-8 h-8" />
              </div>
            ) : sentimentScore[0].label.includes('Kritis') || sentimentScore[0].label.toUpperCase().includes('NEG') ? (
              <div className="p-3 rounded-full bg-rose-100 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400">
                <Frown className="w-8 h-8" />
              </div>
            ) : (
              <div className="p-3 rounded-full bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400">
                <Meh className="w-8 h-8" />
              </div>
            )}
            <div>
              <div className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                {outputText}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Evaluasi nada tulisan berbasis leksikon kata
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Distribusi Penilaian:
            </h4>
            {sentimentScore.map((item, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-xs text-slate-700 dark:text-slate-300">
                  <span className="font-medium">{item.label}</span>
                  <span className="font-mono text-slate-500 dark:text-slate-400">{(item.score * 100).toFixed(0)}%</span>
                </div>
                <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      item.label.includes('Positif') || item.label.toUpperCase().includes('POS')
                        ? 'bg-emerald-500'
                        : item.label.includes('Kritis') || item.label.toUpperCase().includes('NEG')
                        ? 'bg-rose-500'
                        : 'bg-indigo-500'
                    }`}
                    style={{ width: `${Math.round(item.score * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="prose dark:prose-invert max-w-none">
          <p className="text-sm sm:text-base leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap font-sans">
            {outputText}
          </p>
        </div>
      )}

      {/* Word / Char comparison */}
      <div className="mt-5 pt-3 border-t border-slate-200 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 flex-wrap gap-2">
        <div className="flex items-center gap-4">
          <span>
            Panjang Teks: <strong className="text-slate-900 dark:text-slate-200">{outputText.trim().split(/\s+/).filter(Boolean).length} kata</strong>
          </span>
          {task === 'summarization' && (
            <span>
              Kompresi:{' '}
              <strong className="text-emerald-600 dark:text-emerald-400">
                {Math.max(
                  0,
                  Math.round(
                    (1 -
                      outputText.trim().split(/\s+/).filter(Boolean).length /
                        Math.max(1, originalText.trim().split(/\s+/).filter(Boolean).length)) *
                      100
                  )
                )}
                % lebih padat
              </strong>
            </span>
          )}
        </div>
        <span className="text-[11px] text-slate-400 dark:text-slate-500">Tersimpan di IndexedDB browser lokal</span>
      </div>
    </div>
  );
};
