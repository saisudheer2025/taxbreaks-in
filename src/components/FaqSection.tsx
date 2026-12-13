export const FAQS = [
  {
    q: "What counts as a tax break here?",
    a: "Every statutory deduction, exemption, rebate, lower special tax rate (like 20% STCG u/s 196 or 22% domestic company tax u/s 200), presumptive income allowance (44AD / 44ADA / 44AE), and timing deferral enacted under the Income-tax Act, 2025 and Finance Act, 2026.",
  },
  {
    q: "Why doesn’t the directory add up one cumulative ₹ total?",
    a: "Many Indian deductions share a single statutory cap—for example, PPF, ELSS, EPF, Sukanya Samriddhi, and home loan principal all compete inside the same ₹1,50,000 Section 123 (80C) basket, and you can only file under either the New or Old Regime. Our Saved List and Regime Estimator enforce those overlaps automatically.",
  },
  {
    q: "How does the 1961 Act ↔ 2025 Act mapping help?",
    a: "Prior-year ITRs, case laws, and statutory commentaries cite 1961 Act sections (like 80C, 80D, 44ADA, 87A), while Tax Year 2026–27 uses the renumbered Income-tax Act, 2025 (Sections 123, 126, 58, 156). Both numbers are indexed everywhere so searches and /crosswalk work in either direction.",
  },
  {
    q: "Do I need an account or to upload my PAN?",
    a: "No. All tax calculations, HRA/44ADA estimates, and Saved bookmarks run 100% inside your browser with zero login and zero server storage of financial data.",
  },
  {
    q: "How are updates checked from official government sources?",
    a: "We check official CBDT circulars, notifications, and Government of India portals (incometax.gov.in, egazette.gov.in, indiacode.nic.in, udyamregistration.gov.in, and startupindia.gov.in) daily. Every update to tax rates, limits, or due dates is cross-checked against the official text and worked statutory examples before going live.",
  },
];

export function FaqSection() {
  return (
    <section className="no-print mt-14 pt-10 border-t border-[#e3ddd3]" aria-labelledby="faq-heading">
      <p className="text-xs font-semibold uppercase tracking-wider text-[#c23b22] mb-1">
        Questions
      </p>
      <h2
        id="faq-heading"
        className="font-serif-display text-2xl sm:text-3xl font-medium text-[#141413] mb-5"
      >
        How TaxBreaks.in works
      </h2>

      <div className="bg-white border border-[#e3ddd3] rounded-lg divide-y divide-[#e3ddd3]">
        {FAQS.map((item) => (
          <details key={item.q} className="group p-5">
            <summary className="list-none flex items-center justify-between gap-4 cursor-pointer font-medium text-sm sm:text-base text-[#141413]">
              <span>{item.q}</span>
              <span className="text-[#57534e] group-open:rotate-45 transition-transform text-lg leading-none">
                +
              </span>
            </summary>
            <p className="text-sm text-[#57534e] mt-3 leading-relaxed">
              {item.a}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
