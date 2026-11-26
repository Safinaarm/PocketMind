import React from 'react';
import { ShieldCheck, WifiOff, Database, Zap } from 'lucide-react';

export const PrivacyBanner: React.FC = () => {
  return (
    <div className="bg-gradient-to-br from-white via-slate-50 to-indigo-50/50 dark:from-slate-900 dark:via-slate-900/80 dark:to-indigo-950/40 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-5 sm:p-6 shadow-sm backdrop-blur-sm transition-colors">
      <div className="flex items-center gap-2.5 mb-3">
        <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-500/10 border border-emerald-300 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-400">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Jaminan Privasi & Operasional Mandiri
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Seluruh data dan teks Anda diproses langsung di peramban tanpa pernah keluar ke jaringan luar.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
        <div className="p-3 rounded-xl bg-white/90 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/80 shadow-xs transition-colors">
          <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 mb-1">
            <Zap className="w-4 h-4" />
            <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-200">Mode Kilat Instan</h4>
          </div>
          <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
            Pemrosesan berjalan seketika dalam beberapa milidetik tanpa perlu mengunduh data ratusan MB.
          </p>
        </div>

        <div className="p-3 rounded-xl bg-white/90 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/80 shadow-xs transition-colors">
          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 mb-1">
            <WifiOff className="w-4 h-4" />
            <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-200">Bekerja Tanpa Internet</h4>
          </div>
          <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
            Dapat digunakan saat bepergian, di pesawat, atau saat koneksi internet mati total.
          </p>
        </div>

        <div className="p-3 rounded-xl bg-white/90 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/80 shadow-xs transition-colors">
          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 mb-1">
            <Database className="w-4 h-4" />
            <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-200">Database Lokal (IndexedDB)</h4>
          </div>
          <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
            Riwayat catatan disimpan di penyimpanan internal browser pada disk komputer atau ponsel Anda.
          </p>
        </div>

        <div className="p-3 rounded-xl bg-white/90 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/80 shadow-xs transition-colors">
          <div className="flex items-center gap-2 text-violet-600 dark:text-violet-400 mb-1">
            <ShieldCheck className="w-4 h-4" />
            <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-200">Tanpa Server & Akun</h4>
          </div>
          <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
            Bebas dari login, tanpa biaya langganan, dan dokumen rahasia Anda tetap sepenuhnya aman.
          </p>
        </div>
      </div>
    </div>
  );
};
