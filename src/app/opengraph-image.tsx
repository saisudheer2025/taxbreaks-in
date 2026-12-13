import { ImageResponse } from "next/og";

export const alt = "TaxBreaks.in — Every Indian Income Tax Break & Regime Estimator (FY 2026–27)";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#f7f6f2",
          color: "#141413",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          borderTop: "10px solid #c23b22",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div
              style={{
                width: "44px",
                height: "44px",
                borderRadius: "8px",
                background: "#c23b22",
                color: "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "24px",
                fontWeight: 700,
              }}
            >
              ₹
            </div>
            <span style={{ fontSize: "28px", fontWeight: 700 }}>TaxBreaks.in</span>
          </div>
          <span
            style={{
              fontSize: "20px",
              fontWeight: 600,
              color: "#c23b22",
              background: "#fdf2f0",
              border: "1px solid #f5c6c0",
              padding: "8px 18px",
              borderRadius: "999px",
            }}
          >
            Tax Year 2026–27
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "960px" }}>
          <div style={{ fontSize: "62px", fontWeight: 700, lineHeight: 1.08, letterSpacing: "-0.02em" }}>
            India’s income tax breaks, decoded.
          </div>
          <div style={{ fontSize: "26px", color: "#57534e", lineHeight: 1.4 }}>
            412 deductions, exemptions &amp; business reliefs mapped 1961 ↔ 2025, deterministic Old vs. New regime estimator, and verified GoI citations.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid #e3ddd3",
            paddingTop: "24px",
            fontSize: "20px",
            color: "#57534e",
          }}
        >
          <span>Income-tax Act, 2025 · Finance Act, 2026 · Notified Rules, 2026</span>
          <span style={{ color: "#141413", fontWeight: 600 }}>Open · Source-Linked · Zero PII</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
