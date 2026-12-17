const MAX_LOCAL_STATEMENT_BYTES = 10 * 1024 * 1024; // 10 MB client memory guard

const FORM16_LINE_MARKERS =
  /(?<!^)\s+(?=(?:gross\s+salary|salary\s+as\s+per\s+provisions|house\s+rent\s+allowance|10\(13A\)|hra\s+exempt|total\s+(?:tds|tax\s+deducted)|tds\s+deposited|section\s+123|section\s+126|section\s+80c|section\s+80d|\b80c\b|\b80d\b|80ccd\(1b\)|interest\s+from\s+savings|other\s+income|dividend\s+income))/gi;

/**
 * Redacts PAN/Aadhaar strings in memory and restores line boundaries
 * around common Form 16 / AIS labels when PDF extractors flatten text onto one line.
 */
export function normalizeForm16PdfText(rawText: string): string {
  const redacted = rawText
    .replace(/\b[A-Z]{5}[0-9]{4}[A-Z]\b/gi, "[REDACTED_PAN]")
    .replace(/\b\d{4}[\s-]\d{4}[\s-]\d{4}\b/g, "[REDACTED_UID]");

  return redacted
    .split(/\r?\n/)
    .map((line) => line.replace(FORM16_LINE_MARKERS, "\n").trim())
    .filter(Boolean)
    .join("\n");
}

/**
 * Reads JSON, CSV/TSV, TXT, or Form 16 PDF strictly inside browser memory
 * without uploading any bytes to a server.
 */
export async function extractStatementFileText(file: File): Promise<string> {
  if (file.size > MAX_LOCAL_STATEMENT_BYTES) {
    throw new Error("File is larger than 10 MB. Please upload a smaller statement or paste JSON/CSV.");
  }

  const lower = file.name.toLowerCase();
  const isPdf = lower.endsWith(".pdf") || file.type === "application/pdf";

  if (!isPdf) {
    return await file.text();
  }

  const { extractText, getDocumentProxy } = await import("unpdf");
  const buffer = new Uint8Array(await file.arrayBuffer());
  const pdf = await getDocumentProxy(buffer, {
    verbosity: 0,
    isOffscreenCanvasSupported: false,
    isImageDecoderSupported: false,
  });

  try {
    const { text } = await extractText(pdf, { mergePages: false });
    const joined = Array.isArray(text) ? text.join("\n") : String(text);
    const normalized = normalizeForm16PdfText(joined);
    if (!normalized.trim()) {
      throw new Error(
        "No selectable text found in this PDF (it may be a scanned image). Try downloading your digital Form 16 PDF from TRACES or pasting ITD JSON."
      );
    }
    return normalized;
  } finally {
    await pdf.loadingTask.destroy();
  }
}
