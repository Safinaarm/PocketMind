# PocketMind

> Asisten teks berbasis AI yang berjalan 100% di browser pengguna tanpa ketergantungan server dan tanpa API key. Privasi penuh: data tidak pernah meninggalkan perangkat.

---

## Gambaran Konsep

Sebagian besar asisten teks dan alat ringkasan berbasis AI bergantung pada pengiriman dokumen ke server cloud atau API pihak ketiga. PocketMind membalik paradigma tersebut:

- **100% In-Browser Execution**: Menggunakan model Transformer berformat ONNX yang di-load dan dieksekusi langsung oleh peramban pengguna melalui **WebAssembly (WASM)** dan **WebGPU** di dalam Web Worker terpisah.
- **Offline-First via PWA**: Aplikasi dipaketkan sebagai Progressive Web App dengan Workbox Service Worker. Setelah model diunduh satu kali ke Cache Storage peramban, seluruh fitur dapat digunakan tanpa koneksi internet sama sekali.
- **Penyimpanan Lokal Persisten**: Riwayat ringkasan dan analisis disimpan secara lokal di **IndexedDB**, menjaga catatan tetap tersimpan saat pengguna kembali secara offline.
- **Ekstraksi Dokumen di Browser**: Pengguna dapat menempelkan teks langsung atau mengunggah file `.txt`, `.md`, maupun `.pdf`. Ekstraksi PDF dilakukan seluruhnya di browser melalui PDF.js.

---

## Fitur Utama

1. **Ringkas Teks & Dokumen (Summarization)**
   - Opsi model: `Xenova/distilbart-cnn-6-6` (standar akurat) dan `Xenova/t5-small` (ultra ringan).
   - Pengaturan preset panjang ringkasan (Singkat, Standar, Mendalam).
   - Indikator perbandingan kompresi teks (% kata yang diringkas).

2. **Analisis Sentimen (Sentiment Analysis)**
   - Menggunakan model klasifikasi sentimen on-device.
   - Menampilkan skor keyakinan dan probabilitas nada emosi kalimat.

3. **Terjemahan Lokal (Translation EN &rarr; ID)**
   - Terjemahan teks bahasa Inggris ke bahasa Indonesia tanpa melalui endpoint Google Translate/DeepL API.

4. **Status & Pemantauan Perangkat**
   - Indikator status jaringan real-time (Online vs Offline Aktif).
   - Progress bar download bobot model ke browser cache (persentase, berkas aktif, dan ukuran bita).
   - Pemantauan alokasi memori JS Heap (RAM) dan kuota Cache Storage.

5. **Manajemen Riwayat Dokumen**
   - Pencarian catatan berdasarkan kata kunci.
   - Filter berdasarkan jenis tugas (Ringkasan / Sentimen / Terjemahan).
   - Fitur sematkan catatan (*pin*), salin ke clipboard, dan ekspor seluruh riwayat ke format JSON atau Markdown.
   - Fitur pembacaan suara teks menggunakan Web Speech API.

---

## Tech Stack

- **Framework & UI**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide React
- **Mesin AI**: Transformers.js (`@huggingface/transformers`), ONNX Runtime Web (`onnxruntime-web`)
- **Background Thread**: Web Worker (`src/worker.ts`)
- **Penyimpanan Lokal**: IndexedDB (`idb`)
- **Parser Dokumen**: PDF.js (`pdfjs-dist`)
- **Offline & PWA**: `vite-plugin-pwa`, Workbox
- **Deployment**: GitHub Pages via GitHub Actions

---

## Menjalankan di Lokal

### Prasyarat
- Node.js versi 20 ke atas
- npm

### Langkah Instalasi

1. Clone repositori ini:
   ```bash
   git clone https://github.com/<username>/PocketMind.git
   cd PocketMind
   ```

2. Instal dependensi:
   ```bash
   npm install
   ```

3. Jalankan server pengembangan lokal:
   ```bash
   npm run dev
   ```
   Buka URL yang ditampilkan di terminal (biasanya `http://localhost:5173/`).

4. Build untuk produksi:
   ```bash
   npm run build
   ```
   Hasil build akan berada di direktori `dist/`.

---

## Cara Deploy ke GitHub Pages

PocketMind sudah dilengkapi konfigurasi otomatis GitHub Actions di file `.github/workflows/deploy.yml`.

1. Buat repository baru di GitHub bernama `PocketMind`.
2. Push kode lokal ke branch `main`:
   ```bash
   git init
   git add .
   git commit -m "feat: initial commit pocketmind offline ai assistant"
   git branch -M main
   git remote add origin https://github.com/<username>/PocketMind.git
   git push -u origin main
   ```
3. Di halaman repositori GitHub:
   - Buka menu **Settings** &rarr; **Pages**.
   - Pada bagian **Build and deployment** &rarr; **Source**, pilih **GitHub Actions**.
4. GitHub Actions akan secara otomatis menjalankan workflow build dan mempublikasikan situs ke `https://<username>.github.io/PocketMind/`.

---

## Lisensi

Didistribusikan di bawah lisensi MIT. Silakan gunakan dan kembangkan untuk kebutuhan pribadi maupun edukasi.
