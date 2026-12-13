import Link from "next/link";
import { loadAllBreaks } from "@/lib/content";
import {
  DEADLINE_DEFINITIONS,
  getAllEntityEntries,
  getAllPersonaEntries,
  getAllTopicEntries,
} from "@/lib/slugs";

export function SiteFooter() {
  const breaks = loadAllBreaks();
  const entities = getAllEntityEntries(breaks);
  const topics = getAllTopicEntries(breaks);
  const personas = getAllPersonaEntries(breaks);

  return (
    <footer className="no-print border-t border-[#e4dccf] bg-[#f3ede2]/70 mt-16">
      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* 5-Column Taxonomy Mega-Footer */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-8 pb-10 text-xs">
          {/* Column 1: By Entity */}
          <div>
            <h2 className="font-semibold text-[#1c1917] mb-3 uppercase tracking-wider text-[11px]">
              By entity
            </h2>
            <ul className="space-y-2 text-[#57534e]">
              {entities.map((e) => (
                <li key={e.slug}>
                  <Link
                    href={`/entities/${e.slug}`}
                    className="hover:text-[#1c1917] hover:underline underline-offset-4"
                  >
                    {e.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 2: Topics */}
          <div>
            <h2 className="font-semibold text-[#1c1917] mb-3 uppercase tracking-wider text-[11px]">
              Topics
            </h2>
            <ul className="space-y-2 text-[#57534e]">
              {topics.map((t) => (
                <li key={t.slug}>
                  <Link
                    href={`/topics/${t.slug}`}
                    className="hover:text-[#1c1917] hover:underline underline-offset-4"
                  >
                    {t.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Who it's for */}
          <div>
            <h2 className="font-semibold text-[#1c1917] mb-3 uppercase tracking-wider text-[11px]">
              Who it’s for
            </h2>
            <ul className="space-y-2 text-[#57534e]">
              {personas.map((p) => (
                <li key={p.slug}>
                  <Link
                    href={`/for/${p.slug}`}
                    className="hover:text-[#1c1917] hover:underline underline-offset-4"
                  >
                    {p.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Deadlines */}
          <div>
            <h2 className="font-semibold text-[#1c1917] mb-3 uppercase tracking-wider text-[11px]">
              Deadlines
            </h2>
            <ul className="space-y-2 text-[#57534e]">
              {DEADLINE_DEFINITIONS.map((d) => (
                <li key={d.slug}>
                  <Link
                    href={`/deadlines/${d.slug}`}
                    className="hover:text-[#1c1917] hover:underline underline-offset-4"
                  >
                    {d.dateLabel}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/calendar"
                  className="hover:text-[#1c1917] hover:underline underline-offset-4"
                >
                  Full FY 2026–27 calendar
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 5: Tools & Guides */}
          <div>
            <h2 className="font-semibold text-[#1c1917] mb-3 uppercase tracking-wider text-[11px]">
              Tools &amp; guides
            </h2>
            <ul className="space-y-2 text-[#57534e]">
              <li>
                <Link href="/all" className="hover:text-[#1c1917] hover:underline underline-offset-4">
                  All {breaks.length} tax breaks, A–Z
                </Link>
              </li>
              <li>
                <Link href="/compare" className="hover:text-[#1c1917] hover:underline underline-offset-4">
                  Old vs. New regime calculator
                </Link>
              </li>
              <li>
                <Link href="/tools" className="hover:text-[#1c1917] hover:underline underline-offset-4 font-medium text-[#1c1917]">
                  All 8 dedicated tax tools
                </Link>
              </li>
              <li>
                <Link href="/tools/layoff-gratuity" className="hover:text-[#1c1917] hover:underline underline-offset-4">
                  Severance &amp; gratuity tool
                </Link>
              </li>
              <li>
                <Link href="/tools/advance-tax" className="hover:text-[#1c1917] hover:underline underline-offset-4">
                  Advance tax &amp; Sec 428
                </Link>
              </li>
              <li>
                <Link href="/tools/capital-loss" className="hover:text-[#1c1917] hover:underline underline-offset-4">
                  Capital loss &amp; STCG tool
                </Link>
              </li>
              <li>
                <Link href="/crosswalk" className="hover:text-[#1c1917] hover:underline underline-offset-4">
                  1961 ↔ 2025 Act crosswalk
                </Link>
              </li>
              <li>
                <Link href="/changes" className="hover:text-[#1c1917] hover:underline underline-offset-4">
                  What changed in 2026–27
                </Link>
              </li>
              <li>
                <Link href="/updates" className="hover:text-[#1c1917] hover:underline underline-offset-4">
                  CBDT updates &amp; circulars
                </Link>
              </li>
              <li>
                <Link href="/skills" className="hover:text-[#1c1917] hover:underline underline-offset-4">
                  AI Skills library (.zip)
                </Link>
              </li>
              <li>
                <Link href="/agent" className="hover:text-[#1c1917] hover:underline underline-offset-4">
                  BYOD AI Prompt Studio
                </Link>
              </li>
              <li>
                <Link href="/saved" className="hover:text-[#1c1917] hover:underline underline-offset-4">
                  Saved list &amp; cap check
                </Link>
              </li>
              <li>
                <Link href="/how-we-list" className="hover:text-[#1c1917] hover:underline underline-offset-4">
                  Verification charter
                </Link>
              </li>
              <li>
                <Link href="/sources" className="hover:text-[#1c1917] hover:underline underline-offset-4">
                  Sources &amp; scope
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-[#e4dccf] text-xs text-[#57534e] flex flex-col md:flex-row md:items-center justify-between gap-3">
          <p>
            Information, not legal or CA advice. Covers Indian Tax Year 2026–27 (1 Apr 2026 – 31 Mar 2027) under the Income-tax Act, 2025, Finance Act, 2026 &amp; Notified Rules, 2026.
          </p>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] shrink-0">
            <span className="text-[#78716c]">Open data:</span>
            <a href="/breaks.json" className="hover:text-[#1c1917] underline underline-offset-2">
              breaks.json
            </a>
            <span>·</span>
            <a href="/updates.json" className="hover:text-[#1c1917] underline underline-offset-2">
              updates.json
            </a>
            <span>·</span>
            <a href="/skills.json" className="hover:text-[#1c1917] underline underline-offset-2">
              skills.json
            </a>
            <span>·</span>
            <a href="/llms.txt" className="hover:text-[#1c1917] underline underline-offset-2">
              llms.txt
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
