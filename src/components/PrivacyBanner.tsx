import React from 'react';
import { ShieldCheck, WifiOff, Database, KeyRound, Cpu } from 'lucide-react';

export const PrivacyBanner: React.FC = () => {
  return (
    <div className="bg-gradient-to-br from-slate-900 via-slate-900/80 to-indigo-950/40 border border-slate-800/80 rounded-2xl p-5 sm:p-6 backdrop-blur-sm">
      <div className="flex items-center gap-2.5 mb-3">
        <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-100">
            Jaminan Privasi 100% On-Device
          </h3>
          <p className="text-xs text-slate-400">
            Kecerdasan buatan yang beroperasi utuh di dalam perambanmu.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
          <div className="flex items-center gap-2 text-indigo-400 mb-1">
            <KeyRound className="w-4 h-4" />
            <h4 className="text-xs font-semibold text-slate-200">Tanpa API Key</h4>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Tidak butuh akun, token berbayar, atau kredensial pihak ketiga apa pun.
          </p>
        </div>

        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
          <div className="flex items-center gap-2 text-emerald-400 mb-1">
            <WifiOff className="w-4 h-4" />
            <h4 className="text-xs font-semibold text-slate-200">Offline Mandiri</h4>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Setelah model diunduh sekali, matikan Wi-Fi atau data seluler dan asisten tetap bekerja.
          </p>
        </div>

        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
          <div className="flex items-center gap-2 text-violet-400 mb-1">
            <Cpu className="w-4 h-4" />
            <h4 className="text-xs font-semibold text-slate-200">WebAssembly & WebGPU</h4>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Model ONNX dieksekusi langsung oleh prosesor (CPU/GPU) perangkat kamu lewat Web Worker.
          </p>
        </div>

        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
          <div className="flex items-center gap-2 text-amber-400 mb-1">
            <Database className="w-4 h-4" />
            <h4 className="text-xs font-semibold text-slate-200">IndexedDB Lokal</h4>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Semua riwayat ringkasan & catatan tersimpan di storage browser dan tidak pernah keluar.
          </p>
        </div>
      </div>
    </div>
  );
};
