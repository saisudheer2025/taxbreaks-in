"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  BarChart3,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import {
  compareRegimes,
  type BreakKind,
  type CapGroup,
  type DeadlineCode,
  type DoneBy,
  type TaxBreak,
  type TaxRegimeLabel,
} from "@tax-engine/core";
import { formatInr, useStoredProfile } from "@/lib/storage";
import { EligibilityItrWizard } from "./EligibilityItrWizard";
import { LogSavingsChart } from "./LogSavingsChart";
import { SaveBreakButton } from "./SaveBreakButton";

type SortMode = "featured" | "savings" | "az" | "section";

const TIMELINE_BUCKETS: Array<{
  code: "all" | DeadlineCode;
  label: string;
  sub: string;
}> = [
  { code: "all", label: "All open", sub: "FY 2026–27" },
  { code: "mar_31", label: "31 Mar 2027", sub: "Investments & CG" },
  { code: "jul_31", label: "31 Jul 2027", sub: "Salaried & non-biz" },
  { code: "aug_31", label: "31 Aug 2027", sub: "Non-audit business" },
  { code: "oct_31", label: "31 Oct 2027", sub: "Audit & Companies" },
  { code: "anytime", label: "Event-based", sub: "Year-round / Rules" },
];

const LIFE_EVENTS: Array<{ label: string; persona: string }> = [
  { label: "Laid off or changing jobs", persona: "Changing jobs" },
  { label: "Buying or selling a home", persona: "Homeowner" },
  { label: "Freelancing / consulting (44ADA)", persona: "Self-employed" },
  { label: "Starting an OPC / Pvt Ltd / MSME", persona: "Startup founder" },
  { label: "NRI / returning to India", persona: "NRI or overseas income" },
  { label: "Retiring or aged 60+", persona: "Retired or 60+" },
];

const REGIME_LABELS: Record<TaxRegimeLabel, string> = {
  either: "Either regime",
  new: "New regime",
  old: "Old regime",
  special_rules: "Special rules",
  check_regime: "Check regime",
};

const DONE_BY_LABELS: Record<DoneBy, string> = {
  you: "You",
  employer: "Employer",
  ca: "CA / Auditor",
  bank_or_broker: "Bank / Broker",
};

const KIND_LABELS: Record<BreakKind, string> = {
  deduction: "Deduction",
  exemption: "Exemption",
  rebate: "Rebate",
  credit_refund: "Credit / Refund",
  tax_rate: "Lower Rate",
  timing_deferral: "Timing / Deferral",
  income_calc: "Presumptive / Calc",
  filing: "Filing",
};

export type DirectoryBreakSummary = Pick<
  TaxBreak,
  | "slug"
  | "title"
  | "summary"
  | "regime"
  | "kind"
  | "done_by"
  | "entity_types"
  | "topics"
  | "personas"
  | "act_2025_section"
  | "act_1961_section"
  | "deadline_code"
  | "cap_group_id"
  | "max_claim_amount_inr"
  | "max_tax_savings_top_slab_inr"
  | "amount_label"
  | "featured_rank"
>;

const VALID_REGIMES = ["new", "old", "either", "special_rules"] as const;
const VALID_DEADLINES = [
  "mar_31",
  "jun_15",
  "jul_31",
  "aug_31",
  "oct_31",
  "anytime",
] as const;
const VALID_SORTS: SortMode[] = ["featured", "savings", "az", "section"];

function subscribePopState(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("popstate", callback);
  return () => window.removeEventListener("popstate", callback);
}

function parseDirectorySearch(rawSearch: string) {
  const sp = new URLSearchParams(rawSearch);
  const r = sp.get("regime") as TaxRegimeLabel | null;
  const d = sp.get("deadline") as DeadlineCode | null;
  const s = sp.get("sort") as SortMode | null;
  const who = sp.get("who");

  return {
    query: sp.get("q") ?? "",
    entityType: sp.get("entity") ?? "all",
    topic: sp.get("topic") ?? "all",
    regime: (r && (VALID_REGIMES as readonly string[]).includes(r)
      ? r
      : "all") as "all" | TaxRegimeLabel,
    deadlineFilter: (d && (VALID_DEADLINES as readonly string[]).includes(d)
      ? d
      : "all") as "all" | DeadlineCode,
    doneBy: ((sp.get("done") as DoneBy | null) ?? "all") as "all" | DoneBy,
    kindFilter: ((sp.get("kind") as BreakKind | null) ?? "all") as
      | "all"
      | BreakKind,
    selectedPersonas: who ? who.split(",").filter(Boolean) : [],
    sortBy: (s && VALID_SORTS.includes(s) ? s : "featured") as SortMode,
    indexScope: (sp.get("scope") === "all" ? "all" : "core") as "core" | "all",
  };
}

export function DirectoryExplorer({
  breaks,
  capGroups,
}: {
  breaks: DirectoryBreakSummary[];
  capGroups: CapGroup[];
}) {
  const searchRef = useRef<HTMLInputElement>(null);
  const hasInteractedRef = useRef(false);
  const urlSearch = useSyncExternalStore(
    subscribePopState,
    () => window.location.search,
    () => ""
  );
  const urlDefaults = useMemo(
    () => parseDirectorySearch(urlSearch),
    [urlSearch]
  );

  const [queryOverride, setQueryOverride] = useState<string | null>(null);
  const [entityOverride, setEntityOverride] = useState<string | null>(null);
  const [topicOverride, setTopicOverride] = useState<string | null>(null);
  const [regimeOverride, setRegimeOverride] = useState<
    "all" | TaxRegimeLabel | null
  >(null);
  const [deadlineOverride, setDeadlineOverride] = useState<
    "all" | DeadlineCode | null
  >(null);
  const [doneByOverride, setDoneByOverride] = useState<"all" | DoneBy | null>(
    null
  );
  const [kindOverride, setKindOverride] = useState<"all" | BreakKind | null>(
    null
  );
  const [personasOverride, setPersonasOverride] = useState<string[] | null>(null);
  const [sortOverride, setSortOverride] = useState<SortMode | null>(null);
  const [scopeOverride, setScopeOverride] = useState<"core" | "all" | null>(
    null
  );

  const query = queryOverride ?? urlDefaults.query;
  const entityType = entityOverride ?? urlDefaults.entityType;
  const topic = topicOverride ?? urlDefaults.topic;
  const regime = regimeOverride ?? urlDefaults.regime;
  const deadlineFilter = deadlineOverride ?? urlDefaults.deadlineFilter;
  const doneBy = doneByOverride ?? urlDefaults.doneBy;
  const kindFilter = kindOverride ?? urlDefaults.kindFilter;
  const selectedPersonas = personasOverride ?? urlDefaults.selectedPersonas;
  const sortBy = sortOverride ?? urlDefaults.sortBy;
  const indexScope = scopeOverride ?? urlDefaults.indexScope;

  const setQuery = (val: string) => {
    hasInteractedRef.current = true;
    setQueryOverride(val);
  };
  const setEntityType = (val: string) => {
    hasInteractedRef.current = true;
    setEntityOverride(val);
  };
  const setTopic = (val: string) => {
    hasInteractedRef.current = true;
    setTopicOverride(val);
  };
  const setRegime = (val: "all" | TaxRegimeLabel) => {
    hasInteractedRef.current = true;
    setRegimeOverride(val);
  };
  const setDeadlineFilter = (val: "all" | DeadlineCode) => {
    hasInteractedRef.current = true;
    setDeadlineOverride(val);
  };
  const setDoneBy = (val: "all" | DoneBy) => {
    hasInteractedRef.current = true;
    setDoneByOverride(val);
  };
  const setKindFilter = (val: "all" | BreakKind) => {
    hasInteractedRef.current = true;
    setKindOverride(val);
  };
  const setSelectedPersonas = (
    updater: string[] | ((prev: string[]) => string[])
  ) => {
    hasInteractedRef.current = true;
    setPersonasOverride((prev) => {
      const current = prev ?? urlDefaults.selectedPersonas;
      return typeof updater === "function" ? updater(current) : updater;
    });
  };
  const setSortBy = (val: SortMode) => {
    hasInteractedRef.current = true;
    setSortOverride(val);
  };
  const setIndexScope = (val: "core" | "all") => {
    hasInteractedRef.current = true;
    setScopeOverride(val);
  };

  useEffect(() => {
    const clearOverridesOnPop = () => {
      setQueryOverride(null);
      setEntityOverride(null);
      setTopicOverride(null);
      setRegimeOverride(null);
      setDeadlineOverride(null);
      setDoneByOverride(null);
      setKindOverride(null);
      setPersonasOverride(null);
      setSortOverride(null);
      setScopeOverride(null);
    };
    window.addEventListener("popstate", clearOverridesOnPop);
    return () => window.removeEventListener("popstate", clearOverridesOnPop);
  }, []);

  const [visibleLimit, setVisibleLimit] = useState(12);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedMd, setCopiedMd] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [moreFiltersOpen, setMoreFiltersOpen] = useState(false);
  const [useProfileBracket, setUseProfileBracket] = useState(false);

  const profile = useStoredProfile();
  const profileComparison = useMemo(() => compareRegimes(profile), [profile]);
  const profileMarginalRatePct =
    profileComparison.recommendedRegime === "old"
      ? profileComparison.oldRegime.marginalSlabRatePct
      : profileComparison.newRegime.marginalSlabRatePct;

  const capMap = useMemo(
    () => new Map(capGroups.map((g) => [g.id, g])),
    [capGroups]
  );

  const allEntityTypes = useMemo(() => {
    const counts = new Map<string, number>();
    for (const b of breaks) {
      for (const e of b.entity_types) counts.set(e, (counts.get(e) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count }));
  }, [breaks]);

  const allTopics = useMemo(() => {
    const set = new Set<string>();
    for (const b of breaks) b.topics.forEach((t) => set.add(t));
    return Array.from(set).sort();
  }, [breaks]);

  const allPersonas = useMemo(() => {
    const counts = new Map<string, number>();
    for (const b of breaks) {
      for (const p of b.personas) counts.set(p, (counts.get(p) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count }));
  }, [breaks]);

  const coreCount = useMemo(
    () =>
      breaks.filter(
        (b) => b.featured_rank !== undefined && b.featured_rank !== null
      ).length,
    [breaks]
  );

  const deadlineCounts = useMemo(() => {
    const counts: Record<string, number> = { all: breaks.length };
    for (const b of breaks) {
      counts[b.deadline_code] = (counts[b.deadline_code] ?? 0) + 1;
    }
    return counts;
  }, [breaks]);

  useEffect(() => {
    if (!hasInteractedRef.current) return;
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (entityType !== "all") params.set("entity", entityType);
    if (topic !== "all") params.set("topic", topic);
    if (regime !== "all") params.set("regime", regime);
    if (deadlineFilter !== "all") params.set("deadline", deadlineFilter);
    if (doneBy !== "all") params.set("done", doneBy);
    if (kindFilter !== "all") params.set("kind", kindFilter);
    if (selectedPersonas.length > 0) params.set("who", selectedPersonas.join(","));
    if (sortBy !== "featured") params.set("sort", sortBy);
    if (indexScope === "all") params.set("scope", "all");

    const qs = params.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, "", nextUrl);
  }, [
    query,
    entityType,
    topic,
    regime,
    deadlineFilter,
    doneBy,
    kindFilter,
    selectedPersonas,
    sortBy,
    indexScope,
  ]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA" &&
        document.activeElement?.tagName !== "SELECT"
      ) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const activeFilterCount =
    (query.trim() ? 1 : 0) +
    (entityType !== "all" ? 1 : 0) +
    (topic !== "all" ? 1 : 0) +
    (regime !== "all" ? 1 : 0) +
    (deadlineFilter !== "all" ? 1 : 0) +
    (doneBy !== "all" ? 1 : 0) +
    (kindFilter !== "all" ? 1 : 0) +
    selectedPersonas.length;

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = breaks.filter((b) => {
      if (
        activeFilterCount === 0 &&
        indexScope === "core" &&
        (b.featured_rank === undefined || b.featured_rank === null)
      ) {
        return false;
      }
      if (
        entityType !== "all" &&
        !b.entity_types.includes(entityType as typeof b.entity_types[number])
      ) {
        return false;
      }
      if (topic !== "all" && !b.topics.includes(topic)) return false;
      if (regime !== "all" && b.regime !== regime) return false;
      if (deadlineFilter !== "all" && b.deadline_code !== deadlineFilter) {
        return false;
      }
      if (doneBy !== "all" && b.done_by !== doneBy) return false;
      if (kindFilter !== "all" && b.kind !== kindFilter) return false;
      if (
        selectedPersonas.length > 0 &&
        !selectedPersonas.some((p) => b.personas.includes(p))
      ) {
        return false;
      }
      if (needle) {
        const haystack = [
          b.title,
          b.summary,
          b.act_2025_section,
          b.act_1961_section ?? "",
          ...b.entity_types,
          ...b.topics,
          ...b.personas,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(needle)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "az") return a.title.localeCompare(b.title);
      if (sortBy === "section") {
        return a.act_2025_section.localeCompare(b.act_2025_section);
      }
      if (sortBy === "featured") {
        const rankA = a.featured_rank ?? 9999;
        const rankB = b.featured_rank ?? 9999;
        if (rankA !== rankB) return rankA - rankB;
      }
      const savA = a.max_tax_savings_top_slab_inr ?? 0;
      const savB = b.max_tax_savings_top_slab_inr ?? 0;
      if (savB !== savA) return savB - savA;
      return a.title.localeCompare(b.title);
    });
  }, [
    breaks,
    query,
    entityType,
    topic,
    regime,
    deadlineFilter,
    doneBy,
    kindFilter,
    selectedPersonas,
    sortBy,
    activeFilterCount,
    indexScope,
  ]);

  const matchingSlugs = useMemo(
    () => new Set(filtered.map((b) => b.slug)),
    [filtered]
  );

  const visibleRows = filtered.slice(0, visibleLimit);

  function togglePersona(name: string) {
    setSelectedPersonas((prev) =>
      prev.includes(name) ? prev.filter((p) => p !== name) : [...prev, name]
    );
  }

  function resetAll() {
    hasInteractedRef.current = true;
    setQuery("");
    setEntityType("all");
    setTopic("all");
    setRegime("all");
    setDeadlineFilter("all");
    setDoneBy("all");
    setKindFilter("all");
    setSelectedPersonas([]);
    setSortBy("featured");
    setIndexScope("core");
    setVisibleLimit(12);
  }

  function getRowSavings(item: DirectoryBreakSummary): number | null {
    if (item.max_tax_savings_top_slab_inr === null) return null;
    if (useProfileBracket) {
      if (item.regime === "old" && profileComparison.recommendedRegime === "new") {
        return null;
      }
      if (
        item.max_claim_amount_inr !== null &&
        (item.kind === "deduction" || item.kind === "exemption")
      ) {
        return Math.round(
          item.max_claim_amount_inr * (profileMarginalRatePct / 100) * 1.04
        );
      }
    }
    return item.max_tax_savings_top_slab_inr;
  }

  const origin = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => "https://taxbreaks.in"
  );
  const dynamicPrompt = `Audit my Indian FY 2026–27 tax profile against these ${filtered.length} matching tax breaks (references below). Check Old vs. New Regime and shared caps like Section 123 / 80C (₹1,50,000). Note: I have redacted PAN, Aadhaar, and bank account numbers.\n\n${filtered
    .slice(0, 15)
    .map((b) => `- ${origin}/breaks/${b.slug}.md (${b.title})`)
    .join("\n")}`;

  async function copyText(
    txt: string,
    setter: (val: boolean) => void
  ) {
    try {
      await navigator.clipboard.writeText(txt);
      setter(true);
      setTimeout(() => setter(false), 2000);
    } catch {
      // ignore
    }
  }

  const filteredMarkdown = [
    `# TaxBreaks.in — Filtered List (${filtered.length} breaks)`,
    "",
    ...filtered.map(
      (b) =>
        `- **${b.title}** (${b.act_2025_section}${b.act_1961_section ? ` / ${b.act_1961_section}` : ""}) — ${b.amount_label} [${REGIME_LABELS[b.regime]}] — ${origin}/breaks/${b.slug}.md`
    ),
  ].join("\n");

  return (
    <div id="index" className="space-y-4">
      {/* Primary Search, Entity & Filter Control Bar */}
      <div className="no-print bg-white border border-[#e3ddd3] rounded-lg p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 items-center">
          <div className="sm:col-span-2 lg:col-span-5 relative">
            <Search className="w-4 h-4 text-[#57534e] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="directory-search"
              name="q"
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Search "80C", "retrenchment", "44ADA", "87A"...'
              aria-label="Search tax breaks"
              className="w-full pl-9 pr-10 py-2 text-sm rounded-md border border-[#e3ddd3] bg-[#f7f6f2] focus:bg-white focus:outline-none focus:border-[#141413]"
            />
            <kbd className="hidden sm:inline-block absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] px-1.5 py-0.5 rounded border border-[#e3ddd3] text-[#57534e] bg-white">
              /
            </kbd>
          </div>

          <div className="lg:col-span-3">
            <select
              id="directory-entity"
              name="entity"
              value={entityType}
              onChange={(e) => setEntityType(e.target.value)}
              aria-label="Filter by entity classification"
              className="w-full min-h-[38px] px-3 py-2 text-sm rounded-md border border-[#e3ddd3] bg-[#f7f6f2] focus:bg-white focus:outline-none"
            >
              <option value="all">All situations & entities ({allEntityTypes.length})</option>
              {allEntityTypes.map((e) => (
                <option key={e.name} value={e.name}>
                  {e.name} ({e.count})
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              id="directory-regime"
              name="regime"
              value={regime}
              onChange={(e) =>
                setRegime(e.target.value as "all" | TaxRegimeLabel)
              }
              aria-label="Filter by tax regime"
              className="w-full min-h-[38px] px-3 py-2 text-sm rounded-md border border-[#e3ddd3] bg-[#f7f6f2] focus:bg-white focus:outline-none"
            >
              <option value="all">All regimes</option>
              <option value="either">Either regime</option>
              <option value="new">New regime</option>
              <option value="old">Old regime</option>
              <option value="special_rules">Special rules</option>
            </select>
          </div>

          <div className="sm:col-span-2 lg:col-span-2 flex items-center justify-end">
            <button
              type="button"
              onClick={() => setMoreFiltersOpen((v) => !v)}
              aria-expanded={moreFiltersOpen}
              className="w-full lg:w-auto min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-[#e3ddd3] bg-[#f7f6f2] hover:bg-[#efece4] whitespace-nowrap cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{moreFiltersOpen ? "Hide filters" : "Filters & ITR check"}</span>
              {activeFilterCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-[#c23b22] text-white text-[10px] tabular-nums">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Collapsible Filter Drawer & ITR Wizard (keeps initial view calm and focused) */}
        {moreFiltersOpen && (
          <div className="mt-4 pt-4 border-t border-[#e3ddd3] space-y-4">
            <div className="flex items-center justify-between md:hidden">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#141413]">
                Refine tax breaks & ITR form
              </span>
              <button
                type="button"
                onClick={() => setMoreFiltersOpen(false)}
                aria-label="Close filters"
                className="p-1 rounded border border-[#e3ddd3]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <EligibilityItrWizard onSelectDeadline={(d) => setDeadlineFilter(d)} />

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-[#57534e] mr-1">
                  Life events:
                </span>
                {LIFE_EVENTS.map((ev) => {
                  const active = selectedPersonas.includes(ev.persona);
                  return (
                    <button
                      key={ev.label}
                      type="button"
                      onClick={() => togglePersona(ev.persona)}
                      aria-pressed={active}
                      className={`min-h-[32px] inline-flex items-center px-2.5 py-1 text-xs rounded-full border transition-colors cursor-pointer ${
                        active
                          ? "bg-[#141413] text-white border-[#141413]"
                          : "bg-[#f7f6f2] text-[#57534e] border-[#e3ddd3] hover:text-[#141413] hover:border-[#c23b22]"
                      }`}
                    >
                      {ev.label}
                    </button>
                  );
                })}
              </div>

              <div
                aria-label="Filter by statutory deadline"
                className="flex flex-wrap items-center gap-1.5"
              >
                <span className="text-[11px] font-semibold uppercase tracking-wide text-[#57534e] mr-1">
                  Deadlines:
                </span>
                {TIMELINE_BUCKETS.map((b) => {
                  const active = deadlineFilter === b.code;
                  const count = deadlineCounts[b.code] ?? 0;
                  return (
                    <button
                      key={b.code}
                      type="button"
                      onClick={() =>
                        setDeadlineFilter(active && b.code !== "all" ? "all" : b.code)
                      }
                      aria-pressed={active}
                      title={b.sub}
                      className={`min-h-[32px] inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-full border transition-colors cursor-pointer tabular-nums ${
                        active
                          ? "bg-[#141413] text-white border-[#141413]"
                          : "bg-[#f7f6f2] text-[#141413] border-[#e3ddd3] hover:border-[#c23b22]"
                      }`}
                    >
                      <span>{b.label}</span>
                      <span className={active ? "text-[#fde68a]" : "text-[#c23b22]"}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <label htmlFor="directory-topic" className="block">
                <span className="block text-[11px] font-semibold uppercase tracking-wide text-[#57534e] mb-1">
                  Topic
                </span>
                <select
                  id="directory-topic"
                  name="topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-md border border-[#e3ddd3] bg-[#f7f6f2]"
                >
                  <option value="all">All topics ({allTopics.length})</option>
                  {allTopics.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </label>

              <label htmlFor="directory-done-by" className="block">
                <span className="block text-[11px] font-semibold uppercase tracking-wide text-[#57534e] mb-1">
                  Done by
                </span>
                <select
                  id="directory-done-by"
                  name="done"
                  value={doneBy}
                  onChange={(e) => setDoneBy(e.target.value as "all" | DoneBy)}
                  className="w-full px-3 py-1.5 text-xs rounded-md border border-[#e3ddd3] bg-[#f7f6f2]"
                >
                  <option value="all">Anyone</option>
                  {(Object.keys(DONE_BY_LABELS) as DoneBy[]).map((k) => (
                    <option key={k} value={k}>
                      {DONE_BY_LABELS[k]}
                    </option>
                  ))}
                </select>
              </label>

              <label htmlFor="directory-kind" className="block">
                <span className="block text-[11px] font-semibold uppercase tracking-wide text-[#57534e] mb-1">
                  Kind of relief
                </span>
                <select
                  id="directory-kind"
                  name="kind"
                  value={kindFilter}
                  onChange={(e) =>
                    setKindFilter(e.target.value as "all" | BreakKind)
                  }
                  className="w-full px-3 py-1.5 text-xs rounded-md border border-[#e3ddd3] bg-[#f7f6f2]"
                >
                  <option value="all">All kinds</option>
                  {(Object.keys(KIND_LABELS) as BreakKind[]).map((k) => (
                    <option key={k} value={k}>
                      {KIND_LABELS[k]}
                    </option>
                  ))}
                </select>
              </label>

              <label htmlFor="directory-sort" className="block">
                <span className="block text-[11px] font-semibold uppercase tracking-wide text-[#57534e] mb-1">
                  Sort order
                </span>
                <select
                  id="directory-sort"
                  name="sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortMode)}
                  className="w-full px-3 py-1.5 text-xs rounded-md border border-[#e3ddd3] bg-[#f7f6f2]"
                >
                  <option value="featured">Everyday essentials first</option>
                  <option value="savings">Worth most first</option>
                  <option value="az">A to Z</option>
                  <option value="section">2025 Act section</option>
                </select>
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-[#57534e] mr-1">
                Who you are:
              </span>
              {allPersonas.map((p) => {
                const selected = selectedPersonas.includes(p.name);
                return (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => togglePersona(p.name)}
                    aria-pressed={selected}
                    className={`min-h-[36px] inline-flex items-center px-3 py-1.5 text-xs rounded-full border transition-colors cursor-pointer ${
                      selected
                        ? "bg-[#c23b22] text-white border-[#c23b22]"
                        : "bg-[#f7f6f2] text-[#57534e] border-[#e3ddd3] hover:text-[#141413]"
                    }`}
                  >
                    {p.name}{" "}
                    <span className="opacity-70 tabular-nums">({p.count})</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Results Header, Core/All Index Scope Toggle & Bracket Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <div className="flex flex-wrap items-center gap-3">
          {activeFilterCount === 0 && (
            <div
              role="group"
              aria-label="Directory index scope"
              className="no-print inline-flex items-center rounded-md border border-[#e3ddd3] bg-white p-0.5 text-xs"
            >
              <button
                type="button"
                onClick={() => {
                  setIndexScope("core");
                  setVisibleLimit(12);
                }}
                aria-pressed={indexScope === "core"}
                className={`px-2.5 py-1 rounded font-medium cursor-pointer transition-colors ${
                  indexScope === "core"
                    ? "bg-[#141413] text-white"
                    : "text-[#57534e] hover:text-[#141413]"
                }`}
              >
                Core breaks ({coreCount})
              </button>
              <button
                type="button"
                onClick={() => {
                  setIndexScope("all");
                  setVisibleLimit(12);
                }}
                aria-pressed={indexScope === "all"}
                className={`px-2.5 py-1 rounded font-medium cursor-pointer transition-colors ${
                  indexScope === "all"
                    ? "bg-[#141413] text-white"
                    : "text-[#57534e] hover:text-[#141413]"
                }`}
              >
                Full statutory index ({breaks.length})
              </button>
            </div>
          )}

          <p className="text-sm text-[#57534e] tabular-nums" aria-live="polite">
            Showing <strong className="text-[#141413]">{visibleRows.length}</strong>{" "}
            of <strong className="text-[#141413]">{filtered.length}</strong>{" "}
            {activeFilterCount > 0 ? "matching" : indexScope === "core" ? "core" : "total"} breaks
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setUseProfileBracket((v) => !v)}
            aria-pressed={useProfileBracket}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded border cursor-pointer tabular-nums ${
              useProfileBracket
                ? "bg-[#f0fdf4] border-[#166534] text-[#166534]"
                : "bg-white border-[#e3ddd3] text-[#57534e] hover:text-[#141413]"
            }`}
          >
            {useProfileBracket
              ? `Bracket: Your ${profileMarginalRatePct}% (${profileComparison.recommendedRegime === "new" ? "New" : "Old"})`
              : "Top 30% slab (switch to yours)"}
          </button>

          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded border border-[#e3ddd3] bg-white hover:bg-[#efece4] cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          )}

          <button
            type="button"
            onClick={() => copyText(window.location.href, setCopiedUrl)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded border border-[#e3ddd3] bg-white hover:bg-[#efece4] cursor-pointer"
          >
            {copiedUrl ? (
              <>
                <Check className="w-3 h-3 text-[#166534]" />
                <span>Link copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                <span>Copy link</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Swiss 4-Column Directory Table */}
      <div className="bg-white border border-[#e3ddd3] rounded-lg overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-[#141413]">
              No tax breaks match those exact filters.
            </p>
            <button
              type="button"
              onClick={resetAll}
              className="mt-3 px-3 py-1.5 text-xs font-medium rounded-md bg-[#141413] text-white cursor-pointer"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead className="hidden sm:table-header-group bg-[#f7f6f2] border-b border-[#e3ddd3] text-[11px] uppercase tracking-wider text-[#57534e]">
              <tr>
                <th className="w-10 px-3 py-2.5 text-center font-semibold" title="Quantified on scale">
                  •
                </th>
                <th className="px-4 py-2.5 font-semibold">Break & statutory authority</th>
                <th className="w-52 px-4 py-2.5 text-right font-semibold">
                  Up to, a year
                </th>
                <th className="no-print w-24 px-4 py-2.5 text-right font-semibold">
                  Save
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e3ddd3]">
              {visibleRows.map((item) => {
                const cap = item.cap_group_id
                  ? capMap.get(item.cap_group_id)
                  : undefined;
                const rowSavings = getRowSavings(item);

                return (
                  <tr
                    key={item.slug}
                    className="hover:bg-[#f7f6f2]/60 transition-colors flex flex-col sm:table-row px-4 py-4 sm:p-0"
                  >
                    {/* Column 1: Scale Dot */}
                    <td className="hidden sm:table-cell px-3 py-4 text-center align-top pt-5">
                      <span
                        title={
                          rowSavings !== null
                            ? `Quantified up to ${formatInr(rowSavings)}`
                            : "Formula or rate-based relief"
                        }
                        className={`inline-block w-2.5 h-2.5 rounded-full ${
                          rowSavings !== null
                            ? "bg-[#c23b22]"
                            : "border border-[#b8b0a2] bg-transparent"
                        }`}
                      />
                    </td>

                    {/* Column 2: Clean Typographic Break Cell (Zero Pill Clutter) */}
                    <td className="sm:px-4 sm:py-4 align-top">
                      <Link
                        href={`/breaks/${item.slug}`}
                        className="font-serif-display text-lg font-medium text-[#141413] hover:text-[#c23b22] transition-colors leading-snug"
                      >
                        {item.title}
                      </Link>
                      <p className="text-sm text-[#57534e] mt-1 leading-relaxed">
                        {item.summary}
                      </p>
                      <p className="text-[11px] text-[#78716c] mt-2 leading-normal">
                        <span className="font-medium text-[#141413]">
                          {REGIME_LABELS[item.regime]}
                        </span>
                        {" · "}
                        <span>{item.act_2025_section}</span>
                        {item.act_1961_section && (
                          <span> ({item.act_1961_section})</span>
                        )}
                        {" · "}
                        <span>{item.entity_types.slice(0, 3).join(", ")}</span>
                        {cap && (
                          <span className="text-[#92400e] font-medium">
                            {" · "}Shared cap: {cap.label}
                          </span>
                        )}
                      </p>
                    </td>

                    {/* Column 3: Quantified Savings & Mobile Save Row */}
                    <td className="sm:px-4 sm:py-4 sm:text-right align-top mt-3 sm:mt-0 flex items-center justify-between sm:table-cell">
                      <div>
                        {rowSavings !== null ? (
                          <p className="text-base font-semibold text-[#141413] tabular-nums">
                            {formatInr(rowSavings)}
                          </p>
                        ) : useProfileBracket &&
                          item.regime === "old" &&
                          profileComparison.recommendedRegime === "new" ? (
                          <p className="text-[11px] font-medium text-[#92400e]">
                            Old Regime only (₹0 in New)
                          </p>
                        ) : null}
                        <p className="text-xs text-[#57534e] mt-0.5 tabular-nums">
                          {item.amount_label}
                        </p>
                        {!useProfileBracket && item.regime === "old" && (
                          <p className="text-[11px] font-medium text-[#92400e] mt-0.5">
                            Old Regime only · ₹0 in New
                          </p>
                        )}
                      </div>
                      <div className="sm:hidden no-print">
                        <SaveBreakButton slug={item.slug} compact />
                      </div>
                    </td>

                    {/* Column 4: Desktop Save */}
                    <td className="hidden sm:table-cell no-print px-4 py-4 text-right align-top">
                      <SaveBreakButton slug={item.slug} compact />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {visibleLimit < filtered.length && (
        <div className="no-print flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setVisibleLimit((n) => n + 24)}
            className="px-5 py-2 text-sm font-medium rounded-md bg-[#141413] text-white hover:bg-[#2a2a28] cursor-pointer"
          >
            Show 24 more ({filtered.length - visibleLimit} remaining)
          </button>
          <button
            type="button"
            onClick={() => setVisibleLimit(filtered.length)}
            className="px-5 py-2 text-sm font-medium rounded-md border border-[#e3ddd3] bg-white hover:bg-[#efece4] cursor-pointer"
          >
            Show all {filtered.length} matching breaks
          </button>
        </div>
      )}

      {/* Optional Collapsible Savings Distribution Chart */}
      <details className="no-print bg-white border border-[#e3ddd3] rounded-lg group">
        <summary className="px-4 py-3 flex items-center justify-between gap-3 cursor-pointer list-none select-none text-xs font-medium text-[#57534e] hover:text-[#141413]">
          <span className="inline-flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#c23b22]" />
            <span>
              Visual distribution: maximum tax savings across India’s {breaks.length} provisions
            </span>
          </span>
          <ChevronDown className="w-4 h-4 transition-transform group-open:rotate-180" />
        </summary>
        <div className="px-2 pb-2 pt-1 border-t border-[#efece4]">
          <LogSavingsChart
            allBreaks={breaks}
            matchingSlugs={matchingSlugs}
            bracketRatePct={profileMarginalRatePct}
            useProfileBracket={useProfileBracket}
            recommendedRegime={profileComparison.recommendedRegime}
          />
        </div>
      </details>

      {/* Inline "Hand it to your agent" Strip (everytaxbreak.com parity) */}
      <section
        aria-label="Hand filtered tax breaks to your AI agent"
        className="no-print bg-white border border-[#e3ddd3] rounded-lg p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
      >
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#c23b22] mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Hand it to your agent</span>
          </div>
          <p className="text-sm font-medium text-[#141413]">
            Ask Claude or ChatGPT to audit your Form 16 / AIS against these{" "}
            <strong className="tabular-nums">{filtered.length}</strong> filtered breaks
          </p>
          <p className="text-xs text-[#57534e] mt-0.5">
            Strip PAN, Aadhaar, and bank account numbers before uploading any tax PDF.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
          <button
            type="button"
            onClick={() => copyText(dynamicPrompt, setCopiedPrompt)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-[#141413] text-white hover:bg-[#2a2a28] cursor-pointer"
          >
            {copiedPrompt ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#4ade80]" />
                <span>Prompt copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy prompt</span>
              </>
            )}
          </button>

          <a
            href={`https://claude.ai/new?q=${encodeURIComponent(dynamicPrompt)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md border border-[#e3ddd3] hover:bg-[#efece4]"
          >
            Open in Claude
            <ExternalLink className="w-3 h-3" />
          </a>

          <a
            href={`https://chatgpt.com/?q=${encodeURIComponent(dynamicPrompt)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md border border-[#e3ddd3] hover:bg-[#efece4]"
          >
            Open in ChatGPT
            <ExternalLink className="w-3 h-3" />
          </a>

          <a
            href={`https://gemini.google.com/app?q=${encodeURIComponent(dynamicPrompt)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md border border-[#e3ddd3] hover:bg-[#efece4]"
          >
            Open in Gemini
            <ExternalLink className="w-3 h-3" />
          </a>

          <button
            type="button"
            onClick={() => copyText(filteredMarkdown, setCopiedMd)}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md border border-[#e3ddd3] hover:bg-[#efece4] cursor-pointer"
          >
            {copiedMd ? "Markdown copied" : "Copy as Markdown"}
          </button>
        </div>
      </section>
    </div>
  );
}
