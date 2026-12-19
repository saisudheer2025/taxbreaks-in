export type CRA1Head =
  | "CRA1_MATERIAL"
  | "CRA1_EMPLOYEE"
  | "CRA1_UTILITIES"
  | "CRA1_OVERHEAD"
  | "NON_COST_ITEM";

export type MappedLine = {
  ledger_name: string;
  erp_group: string | null;
  debit: number;
  credit: number;
  mapped_cra1_head: CRA1Head | null;
  mapping_confidence: number | null;
  tier: 1 | 2 | 3;
};

const CRA1_LABELS: Record<CRA1Head, string> = {
  CRA1_MATERIAL: "Raw Materials & Consumables",
  CRA1_EMPLOYEE: "Employee Cost",
  CRA1_UTILITIES: "Utilities",
  CRA1_OVERHEAD: "Overheads",
  NON_COST_ITEM: "Non-Cost Item",
};

const KEYWORD_RULES: Array<{
  keywords: string[];
  head: CRA1Head;
}> = [
  {
    keywords: ["material", "consumable", "store", "spare", "packing", "inventory"],
    head: "CRA1_MATERIAL",
  },
  {
    keywords: ["salary", "wages", "employee", "staff", "bonus", "gratuity", "pf", "esi"],
    head: "CRA1_EMPLOYEE",
  },
  {
    keywords: ["power", "fuel", "electricity", "water", "gas", "utility", "steam"],
    head: "CRA1_UTILITIES",
  },
  {
    keywords: [
      "overhead", "admin", "administrative", "rent", "insurance", "repair",
      "maintenance", "travelling", "travel", "telephone", "printing",
      "stationery", "legal", "professional", "audit", "depreciation",
    ],
    head: "CRA1_OVERHEAD",
  },
  {
    keywords: ["interest", "penalty", "donation", "csr", "dividend", "fine"],
    head: "NON_COST_ITEM",
  },
];

function tier2Match(ledgerName: string): CRA1Head | null {
  const name = ledgerName.toLowerCase();
  for (const rule of KEYWORD_RULES) {
    if (rule.keywords.some((kw) => name.includes(kw.toLowerCase()))) {
      return rule.head;
    }
  }
  return null;
}

type RuleEntry = {
  target_cra1_head: CRA1Head;
  allocation_driver: string | null;
};

export function mapLine(
  ledgerName: string,
  ruleMap: Map<string, RuleEntry>,
): MappedLine {
  const name = ledgerName.trim();
  const exact = ruleMap.get(name);
  if (exact) {
    return {
      ledger_name: name,
      erp_group: null,
      debit: 0,
      credit: 0,
      mapped_cra1_head: exact.target_cra1_head,
      mapping_confidence: 0.95,
      tier: 1,
    };
  }

  const keyword = tier2Match(name);
  if (keyword) {
    return {
      ledger_name: name,
      erp_group: null,
      debit: 0,
      credit: 0,
      mapped_cra1_head: keyword,
      mapping_confidence: 0.70,
      tier: 2,
    };
  }

  return {
    ledger_name: name,
    erp_group: null,
    debit: 0,
    credit: 0,
    mapped_cra1_head: null,
    mapping_confidence: null,
    tier: 3,
  };
}

export function mapLines(
  ledgerNames: string[],
  ruleMap: Map<string, RuleEntry>,
): MappedLine[] {
  return ledgerNames.map((name) => mapLine(name, ruleMap));
}

export function getCRA1Label(head: CRA1Head | null): string {
  if (head === null) return "Unmapped";
  return CRA1_LABELS[head] ?? "Unmapped";
}

export function buildRuleMap(rules: Array<{
  ledger_pattern: string;
  target_cra1_head: CRA1Head;
  allocation_driver: string | null;
}>): Map<string, RuleEntry> {
  const map = new Map<string, RuleEntry>();
  for (const r of rules) {
    map.set(r.ledger_pattern, {
      target_cra1_head: r.target_cra1_head,
      allocation_driver: r.allocation_driver,
    });
  }
  return map;
}

export const CRA1_HEADS: Array<{ value: CRA1Head; label: string }> = [
  { value: "CRA1_MATERIAL", label: "Raw Materials & Consumables" },
  { value: "CRA1_EMPLOYEE", label: "Employee Cost" },
  { value: "CRA1_UTILITIES", label: "Utilities" },
  { value: "CRA1_OVERHEAD", label: "Overheads" },
  { value: "NON_COST_ITEM", label: "Non-Cost Item" },
];
