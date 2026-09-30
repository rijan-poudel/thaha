import { ImageResponse } from "next/og";

export const alt = "thaha — the brochure lied. the wall didn't.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// System fonts only — the card must render on a cold server with zero
// network fetches. Soft-loud: warm paper, charcoal, one tangerine chip.
export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#faf7f2",
          color: "#26231f",
          padding: "64px 72px",
          fontFamily: "sans-serif",
          boxSizing: "border-box",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 18,
              background: "#e8531a",
              color: "#1c1916",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 36,
              fontWeight: 700,
            }}
          >
            थ
          </div>
          <div style={{ fontSize: 40, fontWeight: 800, letterSpacing: -1 }}>thaha</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ fontSize: 96, fontWeight: 800, letterSpacing: -3, lineHeight: 1.05 }}>
            The brochure lied.
          </div>
          <div
            style={{
              display: "flex",
              alignSelf: "flex-start",
              background: "rgba(232,83,26,0.16)",
              borderRadius: 16,
              padding: "4px 24px",
              fontSize: 96,
              fontWeight: 800,
              letterSpacing: -3,
              color: "#26231f",
            }}
          >
            We kept the receipts.
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: "#6b655c" }}>
          <div style={{ fontWeight: 600 }}>anonymous rants from verified Nepali students</div>
          <div>no accounts · no names · no ads</div>
        </div>
      </div>
    ),
    { ...size },
  );
}
