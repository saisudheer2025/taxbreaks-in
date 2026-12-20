import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@/lib/rate-limit";
import { containsSensitiveIdPattern } from "@/lib/site-url";
import { stripCrlf } from "@/lib/tokens";

const FeatureRequestSchema = z.object({
  kind: z.enum([
    "feedback",
    "calculator",
    "automation_support",
    "agent_skill",
    "tax_break",
    "grievance",
    "other",
  ]),
  title: z.string().min(5).max(120),
  details: z.string().min(15).max(1500),
  useCase: z.string().max(500).optional().or(z.literal("")),
  website: z.string().max(100).optional(), // Silent honeypot
});

const KIND_LABELS: Record<z.infer<typeof FeatureRequestSchema>["kind"], string> = {
  feedback: "Feedback / Suggestion",
  calculator: "Calculator / Tool Request",
  automation_support: "Automation Support",
  agent_skill: "AI Agent Skill",
  tax_break: "Bug / Wrong Rule",
  grievance: "Grievance / Data Removal",
  other: "Other",
};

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
  const rl = checkRateLimit(`feature-requests:${ip}`, 5, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests submitted. Please wait a minute and retry." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = FeatureRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          "Please include a short title (5+ chars) and details (15+ chars) describing what you need.",
      },
      { status: 400 }
    );
  }

  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return NextResponse.json(
      { message: "Thank you—your request has been logged for review." },
      { status: 202 }
    );
  }

  const piiError = containsSensitiveIdPattern(
    `${parsed.data.title} ${parsed.data.useCase ?? ""} ${parsed.data.details}`
  );
  if (piiError) {
    return NextResponse.json({ error: piiError }, { status: 400 });
  }

  const githubRepo = process.env.GITHUB_REPO;
  const githubToken = process.env.GITHUB_TOKEN;

  if (!githubRepo || !githubToken) {
    return NextResponse.json(
      {
        error:
          "Request submissions are not enabled on this preview yet. You can open an issue on GitHub to suggest a new tool, skill, or tax rule.",
      },
      { status: 503 }
    );
  }

  const kindLabel = KIND_LABELS[parsed.data.kind];
  const safeTitle = stripCrlf(parsed.data.title.trim());
  const safeDetails = parsed.data.details.trim();
  const safeUseCase = parsed.data.useCase?.trim() || "Not specified";

  const ghRes = await fetch(`https://api.github.com/repos/${githubRepo}/issues`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${githubToken}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "TaxCode-India-Web",
    },
    body: JSON.stringify({
      title: `[${kindLabel} Request] ${safeTitle}`,
      labels: ["feature-request", parsed.data.kind],
      body: [
        `**Request Category:** ${kindLabel}`,
        `**Who / Use Case:** ${safeUseCase}`,
        "",
        "### Details",
        safeDetails,
      ].join("\n"),
    }),
  });

  if (!ghRes.ok) {
    return NextResponse.json(
      { error: "Unable to record your request right now." },
      { status: 502 }
    );
  }

  return NextResponse.json(
    { message: "Thank you—your request was submitted for the roadmap!" },
    { status: 200 }
  );
}
