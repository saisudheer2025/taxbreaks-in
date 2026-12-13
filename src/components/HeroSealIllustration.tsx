export function HeroSealIllustration() {
  return (
    <svg
      viewBox="0 0 188 120"
      aria-hidden="true"
      className="hidden md:block w-44 h-28 shrink-0 text-[#141413]"
    >
      {/* Archival Ledger Sheet */}
      <rect
        x="12"
        y="12"
        width="112"
        height="92"
        rx="4"
        fill="#ffffff"
        stroke="#d6cec0"
        strokeWidth="1.5"
      />
      <line x1="24" y1="28" x2="110" y2="28" stroke="#c23b22" strokeWidth="2" />
      <line x1="24" y1="42" x2="108" y2="42" stroke="#e3ddd3" strokeWidth="1.5" />
      <line x1="24" y1="54" x2="98" y2="54" stroke="#e3ddd3" strokeWidth="1.5" />
      <line x1="24" y1="66" x2="102" y2="66" stroke="#e3ddd3" strokeWidth="1.5" />
      <line x1="24" y1="78" x2="92" y2="78" stroke="#e3ddd3" strokeWidth="1.5" />
      <text
        x="24"
        y="94"
        fontSize="7.5"
        fontWeight="600"
        fill="#57534e"
        letterSpacing="0.7"
      >
        IT ACT 2025
      </text>

      {/* Official Rupee Seal (positioned cleanly clear of ledger text) */}
      <circle
        cx="146"
        cy="74"
        r="27"
        fill="#fdf2f0"
        stroke="#c23b22"
        strokeWidth="1.8"
      />
      <circle
        cx="146"
        cy="74"
        r="21.5"
        fill="none"
        stroke="#c23b22"
        strokeWidth="0.9"
        strokeDasharray="2 2"
      />
      <text
        x="146"
        y="81"
        textAnchor="middle"
        fontSize="21"
        fontWeight="600"
        fill="#c23b22"
      >
        ₹
      </text>
    </svg>
  );
}
