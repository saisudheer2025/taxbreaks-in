import { NextResponse } from "next/server";

function parseCSV(text: string): Array<{
  ledger_name: string;
  erp_group: string | null;
  debit: number;
  credit: number;
}> {
  const lines = text.split(/\r?\n/).filter((l) => l.trim() !== "");
  if (lines.length === 0) return [];

  // Detect header
  const first = lines[0].toLowerCase();
  const hasHeader =
    first.includes("ledger") ||
    first.includes("debit") ||
    first.includes("credit") ||
    first.includes("group");
  const start = hasHeader ? 1 : 0;

  const rows: Array<{
    ledger_name: string;
    erp_group: string | null;
    debit: number;
    credit: number;
  }> = [];

  for (let i = start; i < lines.length; i++) {
    const cols = lines[i].split(",").map((c) => c.trim());
    if (cols.length < 2) continue;
    const ledger_name = cols[0];
    const erp_group = cols[1] || null;
    const debit = parseFloat(cols[2] ?? "0") || 0;
    const credit = parseFloat(cols[3] ?? "0") || 0;
    if (!ledger_name) continue;
    rows.push({ ledger_name, erp_group, debit, credit });
  }
  return rows;
}

export async function POST(req: Request): Promise<NextResponse> {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const clientId = formData.get("client_id") as string | null;
    const fy = formData.get("fy") as string | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }
    if (!clientId || !fy) {
      return NextResponse.json(
        { error: "client_id and fy are required" },
        { status: 400 },
      );
    }

    const text = await file.text();
    const rows = parseCSV(text);

    if (rows.length === 0) {
      return NextResponse.json(
        { error: "No valid rows found in file" },
        { status: 400 },
      );
    }

    return NextResponse.json({
      rows,
      count: rows.length,
      client_id: clientId,
      fy,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Parse failed" },
      { status: 500 },
    );
  }
}
