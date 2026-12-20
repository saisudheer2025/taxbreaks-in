export type Billed = "Annual" | "Monthly";

export type PricingLine = {
  id: string;
  label: string;
  qty: number;
  rate: number;
  total: number;
  notes?: string;
};

export type PricingSection = {
  id: string;
  label: string;
  lines: PricingLine[];
};

export type PricingTab = {
  id: string;
  label: string;
  sections: PricingSection[];
};

export type RecurringService = {
  id: string;
  label: string;
  tabId: string;
  billed: Billed;
  suggested: number;
  yourPrice: number;
};

export type OneTimeService = {
  id: string;
  label: string;
  suggested: number;
  yourPrice: number;
};

export type PricingState = {
  tabs: PricingTab[];
  recurring: RecurringService[];
  oneTime: OneTimeService[];
};

function lineTotal(qty: number, rate: number): number {
  return Number((qty * rate).toFixed(2));
}

function sectionTotal(section: PricingSection): number {
  return Number(
    section.lines.reduce((sum, l) => sum + lineTotal(l.qty, l.rate), 0).toFixed(
      2,
    ),
  );
}

function tabAnnualTotal(tab: PricingTab): number {
  return Number(
    tab.sections.reduce((sum, s) => sum + sectionTotal(s), 0).toFixed(2),
  );
}

export const DEFAULT_TABS: PricingTab[] = [
  {
    id: "tax",
    label: "Income Tax & TDS",
    sections: [
      {
        id: "tax-prep",
        label: "Income Tax Return Filing",
        lines: [
          {
            id: "itr-business",
            label: "Business ITR (ITR-3 / ITR-6)",
            qty: 1,
            rate: 5000,
            total: 5000,
            notes: "Company / LLP / firm income tax return",
          },
          {
            id: "itr-individual",
            label: "Individual ITR (ITR-1 / ITR-2)",
            qty: 2,
            rate: 2000,
            total: 4000,
            notes: "Owner / director personal returns",
          },
          {
            id: "tax-audit",
            label: "Tax Audit u/s 44AB",
            qty: 1,
            rate: 15000,
            total: 15000,
            notes: "Turnover above threshold, Form 3CA/3CD",
          },
          {
            id: "advance-tax",
            label: "Advance Tax Computation",
            qty: 4,
            rate: 500,
            total: 2000,
            notes: "Quarterly advance tax challans",
          },
        ],
      },
      {
        id: "tds",
        label: "TDS Returns",
        lines: [
          {
            id: "tds-24q",
            label: "TDS Return 24Q (Salary)",
            qty: 4,
            rate: 1500,
            total: 6000,
            notes: "Quarterly salary TDS",
          },
          {
            id: "tds-26q",
            label: "TDS Return 26Q (Non-Salary)",
            qty: 4,
            rate: 1500,
            total: 6000,
            notes: "Quarterly non-salary TDS",
          },
          {
            id: "tds-27q",
            label: "TDS Return 27Q (NRI)",
            qty: 2,
            rate: 1000,
            total: 2000,
            notes: "Half-yearly NRI TDS",
          },
        ],
      },
    ],
  },
  {
    id: "gst",
    label: "GST & Books",
    sections: [
      {
        id: "gst-returns",
        label: "GST Returns",
        lines: [
          {
            id: "gstr1",
            label: "GSTR-1 (Monthly)",
            qty: 12,
            rate: 1000,
            total: 12000,
            notes: "Outward supply return",
          },
          {
            id: "gstr3b",
            label: "GSTR-3B (Monthly)",
            qty: 12,
            rate: 1000,
            total: 12000,
            notes: "Summary return & tax payment",
          },
          {
            id: "gstr9",
            label: "GSTR-9 (Annual)",
            qty: 1,
            rate: 5000,
            total: 5000,
            notes: "Annual GST return",
          },
          {
            id: "gstr9c",
            label: "GSTR-9C (Reconciliation)",
            qty: 1,
            rate: 10000,
            total: 10000,
            notes: "GST audit reconciliation",
          },
        ],
      },
      {
        id: "books",
        label: "Books Maintenance",
        lines: [
          {
            id: "ledger",
            label: "Ledger Maintenance (Monthly)",
            qty: 12,
            rate: 2000,
            total: 24000,
            notes: "Monthly bookkeeping",
          },
          {
            id: "bank-rec",
            label: "Bank Reconciliation (Monthly)",
            qty: 12,
            rate: 500,
            total: 6000,
            notes: "Monthly bank reconciliation",
          },
          {
            id: "e-invoice",
            label: "E-Invoicing Setup",
            qty: 1,
            rate: 3000,
            total: 3000,
            notes: "One-time e-invoice IRN setup",
          },
        ],
      },
    ],
  },
  {
    id: "payroll",
    label: "Payroll & Statutory",
    sections: [
      {
        id: "payroll-monthly",
        label: "Monthly Payroll",
        lines: [
          {
            id: "salary",
            label: "Salary Computation (Monthly)",
            qty: 12,
            rate: 3000,
            total: 36000,
            notes: "Monthly salary processing",
          },
          {
            id: "pf",
            label: "PF Return (Monthly)",
            qty: 12,
            rate: 1000,
            total: 12000,
            notes: "EPF monthly return",
          },
          {
            id: "esi",
            label: "ESI Return (Monthly)",
            qty: 12,
            rate: 1000,
            total: 12000,
            notes: "ESIC monthly return",
          },
          {
            id: "pt",
            label: "Professional Tax",
            qty: 12,
            rate: 500,
            total: 6000,
            notes: "Monthly PT deposit & return",
          },
        ],
      },
      {
        id: "payroll-annual",
        label: "Annual Payroll",
        lines: [
          {
            id: "form16",
            label: "Form 16 Issuance",
            qty: 10,
            rate: 500,
            total: 5000,
            notes: "Per employee TDS certificate",
          },
        ],
      },
    ],
  },
  {
    id: "vendor",
    label: "Vendor Payments",
    sections: [
      {
        id: "vendor-monthly",
        label: "Monthly Vendor Compliance",
        lines: [
          {
            id: "tds-vendor",
            label: "TDS on Vendor Payments",
            qty: 12,
            rate: 800,
            total: 9600,
            notes: "TDS deduction & deposit on vendors",
          },
          {
            id: "gst-expense",
            label: "GST on Expenses Reconciliation",
            qty: 4,
            rate: 1500,
            total: 6000,
            notes: "Quarterly GST expense reconciliation",
          },
          {
            id: "26as",
            label: "26AS Reconciliation",
            qty: 4,
            rate: 1000,
            total: 4000,
            notes: "Quarterly 26AS vs books match",
          },
        ],
      },
    ],
  },
  {
    id: "roc",
    label: "ROC & Advisory",
    sections: [
      {
        id: "roc-filings",
        label: "ROC Annual Filings",
        lines: [
          {
            id: "aoc4",
            label: "AOC-4 Filing",
            qty: 1,
            rate: 3000,
            total: 3000,
            notes: "Annual financial statements",
          },
          {
            id: "mgt7",
            label: "MGT-7 Filing",
            qty: 1,
            rate: 3000,
            total: 3000,
            notes: "Annual return",
          },
          {
            id: "din-kyc",
            label: "DIN KYC",
            qty: 2,
            rate: 1000,
            total: 2000,
            notes: "Per director",
          },
        ],
      },
      {
        id: "advisory",
        label: "Advisory",
        lines: [
          {
            id: "consultation",
            label: "Advisory Consultation",
            qty: 4,
            rate: 2000,
            total: 8000,
            notes: "Quarterly advisory meetings",
          },
        ],
      },
    ],
  },
];

export const DEFAULT_RECURRING: RecurringService[] = [
  {
    id: "rec-tax",
    label: "Income Tax & TDS",
    tabId: "tax",
    billed: "Annual",
    suggested: 40000,
    yourPrice: 40000,
  },
  {
    id: "rec-gst",
    label: "GST & Books",
    tabId: "gst",
    billed: "Annual",
    suggested: 72000,
    yourPrice: 72000,
  },
  {
    id: "rec-payroll",
    label: "Payroll & Statutory",
    tabId: "payroll",
    billed: "Annual",
    suggested: 71000,
    yourPrice: 71000,
  },
  {
    id: "rec-vendor",
    label: "Vendor Payments",
    tabId: "vendor",
    billed: "Annual",
    suggested: 19600,
    yourPrice: 19600,
  },
  {
    id: "rec-roc",
    label: "ROC & Advisory",
    tabId: "roc",
    billed: "Annual",
    suggested: 16000,
    yourPrice: 16000,
  },
];

export const DEFAULT_ONE_TIME: OneTimeService[] = [
  {
    id: "ot-gst-reg",
    label: "GST Registration",
    suggested: 5000,
    yourPrice: 5000,
  },
  {
    id: "ot-iec",
    label: "IEC Registration",
    suggested: 3000,
    yourPrice: 3000,
  },
  {
    id: "ot-cra2",
    label: "Cost Audit Appointment (CRA-2)",
    suggested: 10000,
    yourPrice: 10000,
  },
  {
    id: "ot-incorporation",
    label: "Company Incorporation",
    suggested: 20000,
    yourPrice: 20000,
  },
];

function deepCloneTabs(tabs: PricingTab[]): PricingTab[] {
  return tabs.map((t) => ({
    ...t,
    sections: t.sections.map((s) => ({
      ...s,
      lines: s.lines.map((l) => ({ ...l })),
    })),
  }));
}

function deepCloneRecurring(r: RecurringService[]): RecurringService[] {
  return r.map((x) => ({ ...x }));
}

function deepCloneOneTime(o: OneTimeService[]): OneTimeService[] {
  return o.map((x) => ({ ...x }));
}

export function computeRecurringSuggested(
  service: RecurringService,
  tabs: PricingTab[],
): number {
  const tab = tabs.find((t) => t.id === service.tabId);
  const annual = tab ? tabAnnualTotal(tab) : 0;
  return service.billed === "Annual" ? annual : Number((annual / 12).toFixed(2));
}

export function computeAnnualized(billed: Billed, yourPrice: number): number {
  return billed === "Annual" ? yourPrice : Number((yourPrice * 12).toFixed(2));
}

export function computeVsSugg(yourPrice: number, suggested: number): number {
  if (!suggested) return 0;
  return Number(((yourPrice - suggested) / suggested) * 100);
}

export function computeOverviewTotals(
  recurring: RecurringService[],
  oneTime: OneTimeService[],
  tabs: PricingTab[],
) {
  const rows = recurring.map((s) => {
    const suggested = computeRecurringSuggested(s, tabs);
    const annualized = computeAnnualized(s.billed, s.yourPrice);
    return {
      ...s,
      suggested,
      annualized,
      vsSugg: computeVsSugg(s.yourPrice, suggested),
    };
  });

  const suggestedAnnualTotal = Number(
    rows.reduce((sum, r) => sum + tabAnnualTotal(tabs.find((t) => t.id === r.tabId)!), 0).toFixed(2),
  );
  const annualizedTotal = Number(
    rows.reduce((sum, r) => sum + r.annualized, 0).toFixed(2),
  );
  const monthlyEquivalent = Number((annualizedTotal / 12).toFixed(2));

  const oneTimeSuggested = Number(
    oneTime.reduce((sum, o) => sum + o.suggested, 0).toFixed(2),
  );
  const oneTimeYourPrice = Number(
    oneTime.reduce((sum, o) => sum + o.yourPrice, 0).toFixed(2),
  );

  const firstYearSuggested = Number((suggestedAnnualTotal + oneTimeSuggested).toFixed(2));
  const firstYearAnnualized = Number((annualizedTotal + oneTimeYourPrice).toFixed(2));

  return {
    rows,
    suggestedAnnualTotal,
    annualizedTotal,
    monthlyEquivalent,
    oneTimeSuggested,
    oneTimeYourPrice,
    oneTimeTotalDiff: computeVsSugg(oneTimeYourPrice, oneTimeSuggested),
    firstYearSuggested,
    firstYearAnnualized,
    firstYearDiff: computeVsSugg(firstYearAnnualized, firstYearSuggested),
  };
}

export function newPricingState(): PricingState {
  return {
    tabs: deepCloneTabs(DEFAULT_TABS),
    recurring: deepCloneRecurring(DEFAULT_RECURRING),
    oneTime: deepCloneOneTime(DEFAULT_ONE_TIME),
  };
}

export const STORAGE_KEY = "cma-os-pricing-state";

export function loadPricingState(): PricingState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return newPricingState();
    const parsed = JSON.parse(raw);
    return {
      tabs: deepCloneTabs(parsed.tabs ?? DEFAULT_TABS),
      recurring: deepCloneRecurring(parsed.recurring ?? DEFAULT_RECURRING),
      oneTime: deepCloneOneTime(parsed.oneTime ?? DEFAULT_ONE_TIME),
    };
  } catch {
    return newPricingState();
  }
}

export function savePricingState(state: PricingState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export function resetPricingState(): PricingState {
  const state = newPricingState();
  savePricingState(state);
  return state;
}

export function formatINR(n: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  }).format(n);
}

export function formatPct(n: number): string {
  const sign = n >= 0 ? "+" : "";
  return `${sign}${n.toFixed(2)}%`;
}
