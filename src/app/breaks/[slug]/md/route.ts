import { NextResponse } from "next/server";
import {
  formatBreakAsMarkdown,
  getBreakBySlug,
  loadAllBreaks,
  loadCapGroups,
} from "@/lib/content";

export async function generateStaticParams() {
  return loadAllBreaks().map((b) => ({ slug: b.slug }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const item = getBreakBySlug(slug);
  if (!item) {
    return new NextResponse("Tax break not found\n", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const capGroup = item.cap_group_id
    ? loadCapGroups().find((g) => g.id === item.cap_group_id)
    : undefined;

  const md = formatBreakAsMarkdown(item, capGroup);
  return new NextResponse(md, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
