import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@/lib/rate-limit";
import { getSiteUrl } from "@/lib/site-url";
import {
  generateRandomToken,
  hashToken,
  stripCrlf,
} from "@/lib/tokens";

const ReminderRequestSchema = z.object({
  email: z.string().email().max(254),
  savedSlugs: z
    .array(z.string().regex(/^[a-z0-9-]+$/))
    .max(50)
    .default([]),
  website: z.string().max(100).optional(), // Honeypot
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
  const rl = checkRateLimit(`reminders:${ip}`, 5, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many reminder requests. Please wait a minute and retry." },
      {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfterSec) },
      }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = ReminderRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please provide a valid email address." },
      { status: 400 }
    );
  }

  // Silent honeypot rejection
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return NextResponse.json(
      { message: "Check your inbox to confirm your reminder subscription." },
      { status: 202 }
    );
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const resendKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM_EMAIL;
  const tokenSecret = process.env.REMINDER_TOKEN_SECRET;
  const siteUrl = getSiteUrl();

  if (!supabaseUrl || !supabaseKey || !resendKey || !fromEmail || !tokenSecret) {
    return NextResponse.json(
      {
        error:
          "Email reminder delivery is not configured on this environment yet. Use the free .ics calendar download above for instant reminders.",
      },
      { status: 503 }
    );
  }

  const normalizedEmail = stripCrlf(parsed.data.email).toLowerCase();
  const confirmToken = generateRandomToken(32);
  const confirmTokenHash = hashToken(confirmToken, tokenSecret);
  const unsubscribeToken = generateRandomToken(32);
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

  // Upsert subscriber into Supabase Postgres (server-side service role)
  const dbRes = await fetch(
    `${supabaseUrl}/rest/v1/reminder_subscribers?on_conflict=email`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        Prefer: "resolution=merge-duplicates,return=minimal",
      },
      body: JSON.stringify({
        email: normalizedEmail,
        jurisdiction: "IN",
        saved_slugs: parsed.data.savedSlugs,
        status: "pending",
        confirm_token_hash: confirmTokenHash,
        confirm_expires_at: expiresAt,
        unsubscribe_token: unsubscribeToken,
        updated_at: new Date().toISOString(),
      }),
    }
  );

  if (!dbRes.ok) {
    return NextResponse.json(
      { error: "Unable to save subscription right now." },
      { status: 502 }
    );
  }

  const confirmUrl = `${siteUrl}/api/v1/reminders/confirm?token=${encodeURIComponent(
    confirmToken
  )}&email=${encodeURIComponent(normalizedEmail)}`;
  const unsubscribeUrl = `${siteUrl}/api/v1/reminders/unsubscribe?token=${encodeURIComponent(
    unsubscribeToken
  )}`;

  const emailRes = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${resendKey}`,
    },
    body: JSON.stringify({
      from: stripCrlf(fromEmail),
      to: [normalizedEmail],
      subject: "Confirm your FY 2026-27 India tax deadline reminders",
      headers: {
        "List-Unsubscribe": `<${unsubscribeUrl}>`,
        "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
      },
      text: [
        "Confirm your TaxBreaks.in deadline reminder subscription:",
        "",
        confirmUrl,
        "",
        "This link expires in 24 hours. If you did not request this, ignore this email.",
      ].join("\n"),
    }),
  });

  if (!emailRes.ok) {
    return NextResponse.json(
      { error: "Subscription recorded, but confirmation email failed to send." },
      { status: 502 }
    );
  }

  return NextResponse.json(
    {
      message:
        "Confirmation email sent! Click the link in your inbox within 24 hours to activate deadline alerts.",
    },
    { status: 200 }
  );
}
