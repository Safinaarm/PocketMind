# PocketMind

> Aplikasi ringkasan dokumen dan catatan mandiri yang berjalan 100% di dalam peramban web (browser). Tidak menggunakan server luar, tidak memerlukan kunci API, dan data pengguna tidak pernah meninggalkan perangkat.

---

## Alur Kerja & Letak Database

### 1. Di Mana Database Disimpan?
Seluruh data catatan, ringkasan, dan riwayat dokumen disimpan di dalam **IndexedDB** bawaan peramban Anda. 

- **Lokasi Fisik pada Disk Komputer (Windows):**
  - **Google Chrome**:  
    `C:\Users\<Nama-Pengguna>\AppData\Local\Google\Chrome\User Data\Default\IndexedDB\`
  - **Microsoft Edge**:  
    `C:\Users\<Nama-Pengguna>\AppData\Local\Microsoft\Edge\User Data\Default\IndexedDB\`
- **Nama Database**: `pocketmind_db` (dengan *object store* bernama `notes`).
- **Cara Melihat Langsung di Browser**:
  1. Buka aplikasi di peramban (Chrome / Edge / Firefox / Safari).
  2. Tekan tombol `F12` untuk membuka **Developer Tools**.
  3. Pilih tab **Application** (atau **Storage** di Firefox).
  4. Di menu panel kiri, klik **IndexedDB** &rarr; **pocketmind_db** &rarr; **notes**.
  5. Anda dapat melihat langsung seluruh catatan yang tersimpan di disk lokal tanpa campur tangan server.

---

### 2. Diagram Alur Pemrosesan Data

```
[ Dokumen / Teks Masuk ]
           │
           ▼
[ Browser Memory (RAM) ] ── (Mode Kilat: 0 MB Unduhan, 5–15 ms)
           │
           ├── Teks diringkas atau diterjemahkan seketika di memori lokal.
           │
           ▼
[ Hasil Ditampilkan ke Layar ]
           │
           ▼ (Klik "Simpan")
[ IndexedDB Lokal di Disk Komputer/HP ] ── (Catatan tersimpan offline permanen)
```

1. **Input Dokumen**: Pengguna menempelkan teks atau mengunggah berkas `.txt`, `.md`, maupun `.pdf`. Ekstraksi PDF dieksekusi secara lokal oleh PDF.js di memori perangkat.
2. **Pemrosesan Teks**:
   - **Mode Kilat (Default)**: Menggunakan algoritma ekstraktif berbasis pembobotan kalimat dan kamus kontekstual. Berjalan dalam **5–15 milidetik**, membutuhkan **0 MB** unduhan data, dan langsung aktif seketika.
   - **Mode Komprehensif (Opsional)**: Menjalankan model berbasis WebAssembly di dalam Web Worker jika pengguna menghendaki pemrosesan berbasis model lanjutan.
3. **Penyimpanan**: Hasil disimpan ke IndexedDB sehingga saat internet dimatikan atau halaman ditutup dan dibuka kembali, seluruh catatan tetap tersedia.

---

## Fitur Utama

- **Ringkas Teks & Berkas**: Meringkas esai, laporan, dan dokumen PDF menjadi poin-poin padat (*Singkat*, *Standar*, atau *Mendalam*).
- **Analisis Nada Tulisan**: Mengevaluasi apakah nada tulisan cenderung bernada positif, apresiatif, netral, atau kritis.
- **Penerjemah Kilat (Inggris &rarr; Indonesia)**: Menerjemahkan kalimat bahasa Inggris ke bahasa Indonesia secara instan tanpa perlu menunggu unduhan berkas besar.
- **PWA & Offline Mandiri**: Dapat diinstal ke homescreen ponsel pintar atau desktop seperti aplikasi komputer native.
- **Manajemen Riwayat Lengkap**: Cari catatan, sematkan (*pin*), dengarkan suara bacaan (*text-to-speech*), dan ekspor ke format JSON atau Markdown.

---

## Menjalankan di Lokal

1. **Instal dependensi:**
   ```bash
   npm install
   ```
2. **Jalankan development server:**
   ```bash
   npm run dev
   ```
3. **Build produksi:**
   ```bash
   npm run build
   ```

---

## Deployment ke GitHub Pages

File alur kerja otomatis tersedia di `.github/workflows/deploy.yml`.

1. Buat repositori baru di GitHub bernama `PocketMind`.
2. Push branch `main`:
   ```bash
   git remote add origin https://github.com/<username>/PocketMind.git
   git push -u origin main
   ```
3. Di GitHub, buka **Settings** &rarr; **Pages** &rarr; pilih Source: **GitHub Actions**.
4. Website akan dipublikasikan secara otomatis ke `https://<username>.github.io/PocketMind/`.
