export const FAQS = [
  {
    q: "Do I need an account or to upload my PAN?",
    a: "No. Every calculation and Form 16 read runs 100% inside your browser—nothing leaves your device.",
  },
  {
    q: "Why don’t all 80C tax savers add up together?",
    a: "PPF, ELSS, EPF, and home loan principal share one ₹1,50,000 limit in the Old Regime; our Checklist flags overlaps automatically.",
  },
  {
    q: "How does the 1961 ↔ 2025 Act mapping help?",
    a: "Search either old names (like 80C, 80D, 87A) or new 2025 Act sections (123, 126, 156) and get the exact same rule.",
  },
  {
    q: "Are deadlines and limits updated from official sources?",
    a: "Yes. We sync daily with Income Tax Dept (CBDT), e-Gazette, and RBI updates.",
  },
];

export function FaqSection() {
  return (
    <section
      className="no-print mt-10 pt-8 border-t border-slate-200"
      aria-labelledby="faq-heading"
    >
      <h2
        id="faq-heading"
        className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 mb-4"
      >
        Quick answers
      </h2>

      <div className="bg-white border border-slate-200/80 rounded-2xl divide-y divide-slate-100 shadow-xs">
        {FAQS.map((item) => (
          <details key={item.q} className="group p-4 sm:p-5">
            <summary className="list-none flex items-center justify-between gap-4 cursor-pointer font-semibold text-sm text-slate-900">
              <span>{item.q}</span>
              <span className="text-slate-400 group-open:rotate-45 transition-transform text-lg leading-none">
                +
              </span>
            </summary>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              {item.a}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
