import * as pdfjsLib from 'pdfjs-dist';

// Konfigurasi worker pdfjs untuk vite
try {
  // Menggunakan worker bundler atau worker CDN fallback
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;
} catch (e) {
  console.warn('PDF.js worker init fallback:', e);
}

export interface ExtractedFileResult {
  text: string;
  fileName: string;
  fileSize: number;
  fileType: 'text' | 'pdf';
  pageCount?: number;
}

/**
 * Membaca teks dari file .txt, .md, .csv
 */
export async function readTextFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target?.result as string || '');
    reader.onerror = () => reject(new Error('Gagal membaca file teks'));
    reader.readAsText(file, 'UTF-8');
  });
}

/**
 * Ekstraksi teks dari file PDF langsung di browser (100% offline, tanpa kirim ke server)
 */
export async function readPdfFile(
  file: File,
  onProgress?: (current: number, total: number) => void
): Promise<{ text: string; pageCount: number }> {
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;
  const numPages = pdf.numPages;

  let fullText = '';

  for (let i = 1; i <= numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items
      .map((item: any) => item.str || '')
      .join(' ')
      .trim();

    if (pageText) {
      fullText += `\n--- Halaman ${i} ---\n` + pageText + '\n';
    }

    if (onProgress) {
      onProgress(i, numPages);
    }
  }

  return {
    text: fullText.trim(),
    pageCount: numPages,
  };
}

/**
 * Helper deteksi dan parsing file otomatis
 */
export async function extractFileContent(
  file: File,
  onProgress?: (current: number, total: number) => void
): Promise<ExtractedFileResult> {
  const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');

  if (isPdf) {
    const { text, pageCount } = await readPdfFile(file, onProgress);
    return {
      text,
      fileName: file.name,
      fileSize: file.size,
      fileType: 'pdf',
      pageCount,
    };
  } else {
    const text = await readTextFile(file);
    return {
      text,
      fileName: file.name,
      fileSize: file.size,
      fileType: 'text',
    };
  }
}
