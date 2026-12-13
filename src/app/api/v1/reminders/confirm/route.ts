import { NextResponse } from "next/server";
import { hashToken, timingSafeEqualHex } from "@/lib/tokens";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token") || "";
  const email = (searchParams.get("email") || "").trim().toLowerCase();

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const tokenSecret = process.env.REMINDER_TOKEN_SECRET;

  if (!token || !email || !supabaseUrl || !supabaseKey || !tokenSecret) {
    return new NextResponse("Invalid or unconfigured confirmation request.", {
      status: 400,
    });
  }

  const lookupRes = await fetch(
    `${supabaseUrl}/rest/v1/reminder_subscribers?email=eq.${encodeURIComponent(
      email
    )}&select=id,confirm_token_hash,confirm_expires_at`,
    {
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
      },
    }
  );

  if (!lookupRes.ok) {
    return new NextResponse("Unable to verify confirmation token.", {
      status: 502,
    });
  }

  const rows = (await lookupRes.json()) as Array<{
    id: string;
    confirm_token_hash: string | null;
    confirm_expires_at: string | null;
  }>;
  const record = rows[0];
  if (!record || !record.confirm_token_hash || !record.confirm_expires_at) {
    return new NextResponse("Confirmation link is invalid or already used.", {
      status: 400,
    });
  }

  if (new Date(record.confirm_expires_at).getTime() < Date.now()) {
    return new NextResponse("Confirmation link has expired. Please re-subscribe.", {
      status: 410,
    });
  }

  const incomingHash = hashToken(token, tokenSecret);
  if (!timingSafeEqualHex(incomingHash, record.confirm_token_hash)) {
    return new NextResponse("Invalid confirmation token.", { status: 403 });
  }

  const updateRes = await fetch(
    `${supabaseUrl}/rest/v1/reminder_subscribers?id=eq.${encodeURIComponent(
      record.id
    )}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
      },
      body: JSON.stringify({
        status: "active",
        confirm_token_hash: null,
        confirm_expires_at: null,
        confirmed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }),
    }
  );

  if (!updateRes.ok) {
    return new NextResponse("Unable to activate subscription.", { status: 502 });
  }

  return new NextResponse(
    "Your TaxBreaks.in deadline reminders are confirmed! You may close this window.",
    { status: 200, headers: { "Content-Type": "text/plain; charset=utf-8" } }
  );
}
