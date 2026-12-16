import { extractText, getDocumentProxy } from "unpdf";

const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36";

const MAX_PDF_BYTES = 6 * 1024 * 1024; // 6 MB cap for serverless memory safety

export interface ExtractedNoticeDocument {
  text: string;
  pdfUrl?: string;
  sourceKind: "pdf" | "html";
}

function stripHtmlToText(html: string): string {
  const withoutChrome = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<header[\s\S]*?<\/header>/gi, " ")
    .replace(/<nav[\s\S]*?<\/nav>/gi, " ")
    .replace(/<footer[\s\S]*?<\/footer>/gi, " ")
    .replace(/<aside[\s\S]*?<\/aside>/gi, " ");

  // Prefer explicit article/content containers (Liferay journal-content-article, PIB, RBI main table)
  const contentContainer =
    withoutChrome.match(/<div[^>]+class=["'][^"']*(?:journal-content-article|asset-content|news-content|innertube)[^"']*["'][^>]*>([\s\S]*?)<\/div>/i)?.[1] ??
    withoutChrome.match(/<article[\s\S]*?<\/article>/i)?.[0] ??
    withoutChrome.match(/<main[\s\S]*?<\/main>/i)?.[0] ??
    withoutChrome;

  return contentContainer
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/Skip to Main Content|Please wait\.{3}/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function resolveUrl(href: string, baseUrl: string): string | null {
  try {
    const resolved = new URL(href.trim(), baseUrl);
    if (resolved.protocol !== "https:" && resolved.protocol !== "http:") {
      return null;
    }
    return resolved.toString();
  } catch {
    return null;
  }
}

async function fetchPdfText(pdfUrl: string, timeoutMs = 15_000): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(pdfUrl, {
      signal: controller.signal,
      redirect: "follow",
      headers: {
        "User-Agent": BROWSER_UA,
        Accept: "application/pdf,*/*",
      },
    });
    if (!res.ok) return null;

    const contentLen = Number(res.headers.get("content-length") || "0");
    if (contentLen > MAX_PDF_BYTES) {
      return null;
    }

    const buf = new Uint8Array(await res.arrayBuffer());
    if (buf.byteLength === 0 || buf.byteLength > MAX_PDF_BYTES) {
      return null;
    }

    const pdf = await getDocumentProxy(buf, { verbosity: 0 });
    try {
      const { text } = await extractText(pdf, { mergePages: true });
      return text.replace(/\s+/g, " ").trim();
    } finally {
      await pdf.loadingTask.destroy();
    }
  } catch (err) {
    console.warn(`[doc-extractor] PDF extraction failed (${pdfUrl}): ${(err as Error).message}`);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Fetches an official GoI notice/circular URL, follows any attached PDF link
 * (e.g. incometaxindia.gov.in /documents/*.pdf), and extracts readable text.
 */
export async function extractOfficialDocumentText(
  noticeUrl: string,
  timeoutMs = 12_000
): Promise<ExtractedNoticeDocument | null> {
  if (noticeUrl.toLowerCase().split("?")[0].endsWith(".pdf")) {
    const pdfText = await fetchPdfText(noticeUrl, timeoutMs);
    if (!pdfText) return null;
    return {
      text: pdfText.slice(0, 24_000),
      pdfUrl: noticeUrl,
      sourceKind: "pdf",
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let html = "";
  try {
    const res = await fetch(noticeUrl, {
      signal: controller.signal,
      redirect: "follow",
      headers: {
        "User-Agent": BROWSER_UA,
        Accept: "text/html,application/xhtml+xml,*/*",
      },
    });
    if (!res.ok) return null;
    const ct = res.headers.get("content-type") || "";
    if (ct.toLowerCase().includes("application/pdf")) {
      const buf = new Uint8Array(await res.arrayBuffer());
      if (buf.byteLength > 0 && buf.byteLength <= MAX_PDF_BYTES) {
        const pdf = await getDocumentProxy(buf, { verbosity: 0 });
        try {
          const { text } = await extractText(pdf, { mergePages: true });
          return {
            text: text.replace(/\s+/g, " ").trim().slice(0, 24_000),
            pdfUrl: noticeUrl,
            sourceKind: "pdf",
          };
        } finally {
          await pdf.loadingTask.destroy();
        }
      }
      return null;
    }
    html = await res.text();
  } catch (err) {
    console.warn(`[doc-extractor] HTML fetch failed (${noticeUrl}): ${(err as Error).message}`);
    return null;
  } finally {
    clearTimeout(timer);
  }

  // Look for attached PDF on the notice page (Liferay /documents/.../*.pdf/<uuid>, e-Gazette, PIB)
  const pdfMatches = [
    ...html.matchAll(/href=["']([^"']*\.pdf(?:\/[^"']*)?(?:\?[^"']*)?)["']/gi),
  ]
    .map((m) => resolveUrl(m[1], noticeUrl))
    .filter((u): u is string => Boolean(u));

  // Prioritize official notification/circular PDFs over generic site footer PDFs
  const preferredPdf =
    pdfMatches.find((u) =>
      /\/documents\/|notification|circular|WriteReadData|press|rule|amendment/i.test(
        u
      )
    ) ?? pdfMatches[0];

  if (preferredPdf) {
    const pdfText = await fetchPdfText(preferredPdf, 15_000);
    if (pdfText && pdfText.length > 40) {
      return {
        text: pdfText.slice(0, 24_000),
        pdfUrl: preferredPdf,
        sourceKind: "pdf",
      };
    }
  }

  // Fallback to cleaned article/content text (nav/header/footer stripped)
  const cleaned = stripHtmlToText(html);
  if (cleaned.length < 40) return null;

  return {
    text: cleaned.slice(0, 16_000),
    sourceKind: "html",
  };
}
