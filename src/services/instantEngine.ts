/**
 * Mesin Pemrosesan Teks Cepat (Client-Side)
 * Berjalan langsung di memori JavaScript browser dalam hitungan milidetik.
 * Tidak memerlukan unduhan berkas ratusan MB dan tidak memerlukan akses internet.
 */

// Stopwords umum untuk penilaian frekuensi kata (Bahasa Indonesia & Inggris)
const STOPWORDS = new Set([
  'yang', 'dan', 'di', 'dari', 'ke', 'ini', 'itu', 'dengan', 'untuk', 'pada', 'adalah',
  'sebagai', 'dalam', 'oleh', 'akan', 'atau', 'juga', 'ada', 'bisa', 'karena', 'mereka',
  'kita', 'saya', 'kamu', 'dia', 'sudah', 'telah', 'saat', 'lebih', 'hanya', 'namun',
  'tetapi', 'jika', 'agar', 'supaya', 'secara', 'serta', 'dapat', 'bahwa', 'bila',
  'the', 'and', 'is', 'in', 'it', 'you', 'that', 'he', 'was', 'for', 'on', 'are',
  'as', 'with', 'his', 'they', 'at', 'be', 'this', 'have', 'from', 'or', 'one',
  'had', 'by', 'word', 'but', 'not', 'what', 'all', 'were', 'we', 'when', 'your',
  'can', 'said', 'there', 'use', 'an', 'each', 'which', 'she', 'do', 'how', 'their'
]);

/**
 * 1. RINGKASAN EKSTRAKTIF CEPAT
 * Memilih kalimat-kalimat paling berbobot berdasarkan frekuensi kata kunci, posisi kalimat,
 * dan kepadatan informasi tanpa memerlukan unduhan model berat.
 */
export function summarizeTextInstantly(
  text: string,
  mode: 'short' | 'medium' | 'detailed' = 'medium'
): { summary: string; durationMs: number; compressionRatio: number } {
  const startTime = performance.now();

  // Pisahkan kalimat secara cerdas
  const rawSentences = text
    .replace(/\r\n/g, '\n')
    .split(/(?<=[.?!])\s+(?=[A-Z0-9\u00C0-\u00DC"'])/g)
    .map((s) => s.trim())
    .filter((s) => s.length > 15);

  if (rawSentences.length <= 2) {
    const duration = Math.round(performance.now() - startTime);
    return { summary: text.trim(), durationMs: Math.max(1, duration), compressionRatio: 0 };
  }

  // Hitung frekuensi kata kunci non-stopword
  const wordFreq: Record<string, number> = {};
  const words = text.toLowerCase().match(/\b[a-z0-9\u00C0-\u00DC-]{3,}\b/g) || [];

  for (const w of words) {
    if (!STOPWORDS.has(w)) {
      wordFreq[w] = (wordFreq[w] || 0) + 1;
    }
  }

  // Berikan skor untuk tiap kalimat
  const sentenceScores: { index: number; text: string; score: number }[] = [];

  rawSentences.forEach((sentence, index) => {
    const sWords = sentence.toLowerCase().match(/\b[a-z0-9\u00C0-\u00DC-]{3,}\b/g) || [];
    let score = 0;

    for (const w of sWords) {
      if (wordFreq[w]) {
        score += wordFreq[w];
      }
    }

    // Normalisasi panjang kalimat agar kalimat terlalu panjang tidak selalu menang
    if (sWords.length > 0) {
      score = score / Math.sqrt(sWords.length);
    }

    // Berikan bobot posisi: kalimat pertama dan paragraf pembuka biasanya merupakan inti pesan
    if (index === 0) score *= 1.8;
    else if (index === 1) score *= 1.3;
    else if (index === rawSentences.length - 1) score *= 1.2;

    sentenceScores.push({ index, text: sentence, score });
  });

  // Tentukan berapa kalimat yang diambil
  let countToPick = 2;
  if (mode === 'short') {
    countToPick = Math.max(1, Math.min(2, Math.ceil(rawSentences.length * 0.25)));
  } else if (mode === 'medium') {
    countToPick = Math.max(2, Math.min(5, Math.ceil(rawSentences.length * 0.4)));
  } else {
    countToPick = Math.max(3, Math.min(8, Math.ceil(rawSentences.length * 0.6)));
  }

  // Urutkan skor tertinggi
  const topSentences = [...sentenceScores]
    .sort((a, b) => b.score - a.score)
    .slice(0, countToPick)
    // Kembalikan urutan sesuai kemunculan aslinya agar alur paragraf tetap mengalir
    .sort((a, b) => a.index - b.index);

  const summary = topSentences.map((s) => s.text).join(' ');
  const durationMs = Math.max(1, Math.round(performance.now() - startTime));

  const origWordCount = text.trim().split(/\s+/).length;
  const sumWordCount = summary.trim().split(/\s+/).length;
  const compressionRatio = Math.max(0, Math.round((1 - sumWordCount / origWordCount) * 100));

  return {
    summary,
    durationMs,
    compressionRatio,
  };
}

/**
 * 2. ANALISIS NADA TULISAN CEPAT (Sentimen / Mood)
 * Menggunakan leksikon polaritas kata untuk mendeteksi kecenderungan nada positif/negatif
 * secara instan tanpa mengunduh model ONNX ratusan megabita.
 */
const POSITIVE_WORDS = new Set([
  'bagus', 'hebat', 'puas', 'senang', 'mudah', 'cepat', 'lancar', 'aman', 'terbaik',
  'suka', 'keren', 'bermanfaat', 'membantu', 'mantap', 'positif', 'sukses', 'unggul',
  'rapi', 'jelas', 'akurat', 'praktis', 'istimewa', 'nyaman', 'percaya', 'ringan',
  'good', 'great', 'excellent', 'amazing', 'fast', 'smooth', 'safe', 'secure', 'best',
  'love', 'like', 'helpful', 'positive', 'success', 'clean', 'clear', 'accurate', 'easy'
]);

const NEGATIVE_WORDS = new Set([
  'buruk', 'jelek', 'kecewa', 'sulit', 'lambat', 'rusak', 'gagal', 'benci', 'masalah',
  'kendala', 'susah', 'rugi', 'parah', 'bingung', 'pusing', 'bahaya', 'bocor', 'kurang',
  'lemot', 'lelet', 'berat', 'salah', 'keliru', 'mengecewakan', 'ribet', 'batal',
  'bad', 'poor', 'slow', 'broken', 'fail', 'failed', 'hate', 'problem', 'issue',
  'hard', 'difficult', 'loss', 'worse', 'worst', 'confusing', 'danger', 'bug', 'error'
]);

export function analyzeToneInstantly(text: string): {
  dominant: string;
  positiveScore: number;
  negativeScore: number;
  neutralScore: number;
  durationMs: number;
} {
  const startTime = performance.now();
  const words = text.toLowerCase().match(/\b[a-z0-9\u00C0-\u00DC-]+\b/g) || [];

  let posCount = 0;
  let negCount = 0;

  for (const w of words) {
    if (POSITIVE_WORDS.has(w)) posCount++;
    if (NEGATIVE_WORDS.has(w)) negCount++;
  }

  const total = posCount + negCount;
  let pos = 0.33;
  let neg = 0.33;
  let neu = 0.34;

  if (total > 0) {
    pos = posCount / total;
    neg = negCount / total;
    neu = Math.max(0.1, 1 - (pos + neg));
  } else {
    neu = 0.85;
    pos = 0.08;
    neg = 0.07;
  }

  // Normalisasi agar total 100%
  const sum = pos + neg + neu;
  pos = Number((pos / sum).toFixed(2));
  neg = Number((neg / sum).toFixed(2));
  neu = Number((1 - (pos + neg)).toFixed(2));

  let dominant = 'Netral / Informatif';
  if (pos > neg && pos > 0.45) dominant = 'Positif / Apresiatif';
  else if (neg > pos && neg > 0.45) dominant = 'Kritis / Negatif';

  return {
    dominant,
    positiveScore: pos,
    negativeScore: neg,
    neutralScore: neu,
    durationMs: Math.max(1, Math.round(performance.now() - startTime)),
  };
}

/**
 * 3. PENERJEMAH KILAT (Inggris -> Indonesia)
 * Kamus frasa & kosakata umum yang diproses secara langsung dalam hitungan milidetik.
 * Tidak perlu mengunduh 200MB model translasi ke perangkat jika hanya butuh terjemahan cepat.
 */
const PHRASE_DICTIONARY: [RegExp, string][] = [
  // Frasa umum
  [/\bartificial intelligence\b/gi, 'kecerdasan terprogram'],
  [/\bmachine learning\b/gi, 'pembelajaran mesin'],
  [/\bdata privacy\b/gi, 'privasi data'],
  [/\bpersonal data\b/gi, 'data pribadi'],
  [/\bwithout server\b/gi, 'tanpa server'],
  [/\bwithout any\b/gi, 'tanpa adanya'],
  [/\bapi key\b/gi, 'kunci akses API'],
  [/\bweb browser\b/gi, 'peramban web'],
  [/\binside the browser\b/gi, 'di dalam peramban'],
  [/\bon-device\b/gi, 'langsung di perangkat'],
  [/\boffline mode\b/gi, 'mode tanpa koneksi'],
  [/\boperating system\b/gi, 'sistem operasi'],
  [/\bfile upload\b/gi, 'unggah berkas'],
  [/\btext summarization\b/gi, 'ringkasan teks'],
  [/\bsentiment analysis\b/gi, 'analisis nada tulisan'],
  [/\bas well as\b/gi, 'dan juga'],
  [/\bin order to\b/gi, 'agar dapat'],
  [/\bfor example\b/gi, 'sebagai contoh'],
  [/\bfirst of all\b/gi, 'pertama-tama'],
  [/\bon the other hand\b/gi, 'di sisi lain'],
  [/\bin addition\b/gi, 'selain itu'],
  [/\bas a result\b/gi, 'sebagai hasilnya'],
  [/\bno api keys\b/gi, 'tanpa kunci API'],
  [/\bno server costs\b/gi, 'tanpa biaya server'],
  [/\btotal offline capability\b/gi, 'kemampuan offline penuh'],
  [/\bis revolutionizing\b/gi, 'sedang merevolusi'],
  [/\brunning entirely inside\b/gi, 'berjalan sepenuhnya di dalam'],
];

const WORD_DICTIONARY: Record<string, string> = {
  the: '',
  a: 'sebuah',
  an: 'sebuah',
  this: 'ini',
  that: 'itu',
  these: 'ini semua',
  those: 'itu semua',
  is: 'adalah',
  are: 'merupakan',
  was: 'dulu',
  were: 'dulu',
  be: 'menjadi',
  been: 'sudah',
  have: 'memiliki',
  has: 'memiliki',
  had: 'telah memiliki',
  do: 'melakukan',
  does: 'melakukan',
  did: 'melakukan',
  can: 'dapat',
  could: 'dapat',
  will: 'akan',
  would: 'akan',
  should: 'seharusnya',
  may: 'mungkin',
  might: 'mungkin',
  must: 'harus',
  and: 'dan',
  or: 'atau',
  but: 'tetapi',
  not: 'tidak',
  never: 'tidak pernah',
  always: 'selalu',
  with: 'dengan',
  without: 'tanpa',
  for: 'untuk',
  from: 'dari',
  to: 'ke',
  in: 'di',
  on: 'pada',
  at: 'di',
  by: 'oleh',
  about: 'tentang',
  after: 'setelah',
  before: 'sebelum',
  between: 'antara',
  into: 'ke dalam',
  through: 'melalui',
  over: 'di atas',
  under: 'di bawah',
  above: 'di atas',
  below: 'di bawah',
  all: 'semua',
  any: 'setiap',
  both: 'keduanya',
  each: 'masing-masing',
  few: 'sedikit',
  more: 'lebih banyak',
  most: 'sebagian besar',
  other: 'lainnya',
  some: 'beberapa',
  such: 'seperti itu',
  no: 'tidak',
  only: 'hanya',
  own: 'sendiri',
  same: 'sama',
  so: 'sehingga',
  than: 'daripada',
  too: 'terlalu',
  very: 'sangat',
  you: 'Anda',
  your: 'Anda',
  yours: 'milik Anda',
  we: 'kita',
  our: 'kami',
  ours: 'milik kami',
  they: 'mereka',
  their: 'mereka',
  theirs: 'milik mereka',
  i: 'saya',
  my: 'saya',
  mine: 'milik saya',
  me: 'saya',
  he: 'dia',
  him: 'dia',
  his: 'milik dia',
  she: 'dia',
  her: 'dia',
  hers: 'milik dia',
  it: 'ini',
  its: 'miliknya',
  what: 'apa',
  which: 'yang mana',
  who: 'siapa',
  whom: 'siapa',
  whose: 'milik siapa',
  where: 'di mana',
  when: 'kapan',
  why: 'mengapa',
  how: 'bagaimana',
  user: 'pengguna',
  users: 'para pengguna',
  device: 'perangkat',
  devices: 'perangkat',
  data: 'data',
  text: 'teks',
  document: 'dokumen',
  documents: 'dokumen',
  file: 'berkas',
  files: 'berkas',
  storage: 'penyimpanan',
  memory: 'memori',
  network: 'jaringan',
  speed: 'kecepatan',
  instant: 'instan',
  fast: 'cepat',
  slow: 'lambat',
  secure: 'aman',
  safe: 'terlindungi',
  private: 'pribadi',
  privacy: 'privasi',
  cloud: 'komputasi awan',
  server: 'server',
  local: 'lokal',
  offline: 'tanpa internet',
  online: 'terhubung',
  easy: 'mudah',
  simple: 'sederhana',
  complete: 'lengkap',
  result: 'hasil',
  history: 'riwayat',
  note: 'catatan',
  notes: 'catatan',
  save: 'simpan',
  delete: 'hapus',
  copy: 'salin',
  download: 'unduh',
  process: 'proses',
  processing: 'memproses',
  runs: 'berjalan',
  running: 'sedang berjalan',
  works: 'bekerja',
  working: 'sedang bekerja',
  helps: 'membantu',
  reads: 'membaca',
  writes: 'menulis',
};

export function translateTextInstantly(text: string): {
  translatedText: string;
  durationMs: number;
  wordCount: number;
} {
  const startTime = performance.now();

  let workingText = text;

  // 1. Ganti frasa-frasa penting terlebih dahulu
  for (const [regex, replacement] of PHRASE_DICTIONARY) {
    workingText = workingText.replace(regex, replacement);
  }

  // 2. Terjemahkan kata per kata dengan mempertahankan tanda baca dan huruf kapital
  const tokens = workingText.split(/(\b[a-zA-Z0-9'-]+\b|[^\s\w]+|\s+)/);

  const translatedTokens = tokens.map((token) => {
    // Jika spasi atau tanda baca
    if (!token || !/^[a-zA-Z0-9'-]+$/.test(token)) {
      return token;
    }

    const lower = token.toLowerCase();
    if (Object.prototype.hasOwnProperty.call(WORD_DICTIONARY, lower)) {
      const match = WORD_DICTIONARY[lower];
      if (!match) return ''; // misal kata 'the' yang dihilangkan

      // Pertahankan huruf kapital awal jika ada
      if (token[0] === token[0].toUpperCase() && token.length > 1 && token[1] === token[1].toLowerCase()) {
        return match.charAt(0).toUpperCase() + match.slice(1);
      }
      return match;
    }

    // Jika tidak ditemukan di kamus, pertahankan kata aslinya
    return token;
  });

  // Bersihkan spasi ganda yang mungkin muncul karena kata yang dihapus
  const translatedText = translatedTokens
    .join('')
    .replace(/[ ]{2,}/g, ' ')
    .replace(/\s+([.,!?:;])/g, '$1')
    .trim();

  const durationMs = Math.max(1, Math.round(performance.now() - startTime));
  const wordCount = translatedText.split(/\s+/).filter(Boolean).length;

  return {
    translatedText,
    durationMs,
    wordCount,
  };
}
