import { NextResponse } from "next/server";

async function handleUnsubscribe(rawToken: string) {
  const token = rawToken.trim();
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!/^[a-zA-Z0-9_-]{16,128}$/.test(token) || !supabaseUrl || !supabaseKey) {
    return new NextResponse("Invalid unsubscribe request.", { status: 400 });
  }

  const res = await fetch(
    `${supabaseUrl}/rest/v1/reminder_subscribers?unsubscribe_token=eq.${encodeURIComponent(
      token
    )}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
      },
      body: JSON.stringify({
        status: "unsubscribed",
        updated_at: new Date().toISOString(),
      }),
    }
  );

  if (!res.ok) {
    return new NextResponse("Unable to process unsubscribe.", { status: 502 });
  }

  return new NextResponse(
    "You have been unsubscribed from TaxBreaks.in deadline reminders.",
    { status: 200, headers: { "Content-Type": "text/plain; charset=utf-8" } }
  );
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token = (searchParams.get("token") || "").replace(/[^a-zA-Z0-9_-]/g, "");
  if (!token) {
    return new NextResponse("Missing unsubscribe token.", { status: 400 });
  }
  const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Confirm Unsubscribe · TaxBreaks.in</title></head>
<body style="font-family:system-ui,sans-serif;max-width:480px;margin:48px auto;padding:20px;background:#faf8f4;color:#141413;">
  <h1 style="font-size:20px;margin-bottom:8px;">Unsubscribe from TaxBreaks.in reminders?</h1>
  <p style="font-size:14px;color:#57534e;line-height:1.5;">Click the button below to confirm you want to stop receiving statutory Indian tax deadline alerts.</p>
  <form method="POST" action="?token=${token}" style="margin-top:16px;">
    <button type="submit" style="background:#141413;color:#fff;border:none;border-radius:6px;padding:10px 16px;font-size:14px;cursor:pointer;">Confirm unsubscribe</button>
  </form>
</body>
</html>`;
  return new NextResponse(html, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}

export async function POST(request: Request) {
  const { searchParams } = new URL(request.url);
  return handleUnsubscribe(searchParams.get("token") || "");
}
