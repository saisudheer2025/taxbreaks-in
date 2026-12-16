import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@/lib/rate-limit";
import { containsSensitiveIdPattern } from "@/lib/site-url";
import { stripCrlf } from "@/lib/tokens";

const MistakeReportSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  details: z.string().min(10).max(1000),
  sourceUrl: z
    .string()
    .url()
    .max(300)
    .refine((v) => /^https?:\/\//i.test(v), "Source URL must use http or https.")
    .optional()
    .or(z.literal("")),
  website: z.string().max(100).optional(), // Silent honeypot
});

function getClientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip") || "unknown";
}

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") || "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return NextResponse.json(
      { error: "Content-Type must be application/json." },
      { status: 415 }
    );
  }

  const ip = getClientIp(request);
  const rl = checkRateLimit(`reports:${ip}`, 5, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many reports submitted. Please wait a minute." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = MistakeReportSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please include at least 10 characters explaining the statutory correction." },
      { status: 400 }
    );
  }

  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return NextResponse.json(
      { message: "Thank you—your report was logged for editorial review." },
      { status: 202 }
    );
  }

  const piiError = containsSensitiveIdPattern(parsed.data.details);
  if (piiError) {
    return NextResponse.json({ error: piiError }, { status: 400 });
  }

  const githubRepo = process.env.GITHUB_REPO; // e.g. "owner/repo"
  const githubToken = process.env.GITHUB_TOKEN;

  if (!githubRepo || !githubToken) {
    return NextResponse.json(
      {
        error:
          "Correction submissions are not enabled on this preview yet. Please verify directly against the linked official CBDT or e-Gazette source.",
      },
      { status: 503 }
    );
  }

  const safeSlug = stripCrlf(parsed.data.slug);
  const safeDetails = parsed.data.details.trim();
  const safeSource = parsed.data.sourceUrl?.trim() || "Not provided";

  const ghRes = await fetch(
    `https://api.github.com/repos/${githubRepo}/issues`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${githubToken}`,
        Accept: "application/vnd.github+json",
        "User-Agent": "TaxCode-India-Web",
      },
      body: JSON.stringify({
        title: `[Statutory Correction] ${safeSlug}`,
        labels: ["statutory-correction"],
        body: [
          `**Break Slug:** \`${safeSlug}\``,
          `**Submitted Source URL:** ${safeSource}`,
          "",
          "### Proposed Correction",
          safeDetails,
        ].join("\n"),
      }),
    }
  );

  if (!ghRes.ok) {
    return NextResponse.json(
      { error: "Unable to create triage issue right now." },
      { status: 502 }
    );
  }

  return NextResponse.json(
    { message: "Correction logged in the statutory editorial review queue." },
    { status: 201 }
  );
}
