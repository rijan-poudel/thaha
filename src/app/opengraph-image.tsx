import { ImageResponse } from "next/og";

export const alt = "thaha — evidence-first college discovery for Nepal";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Rendered at build time (no external font fetch, so it can't fail on a
// cold network). Colours mirror the light-theme tokens in globals.css.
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
          background: "#122314",
          color: "#ffffff",
          padding: "72px 80px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ fontSize: 34, fontWeight: 700, letterSpacing: -1 }}>
            thaha
          </div>
          <div style={{ width: 10, height: 10, borderRadius: 999, background: "#68ef3f", marginBottom: 6 }} />
          <div style={{ fontSize: 22, color: "#b7bda5", letterSpacing: 3, textTransform: "uppercase" }}>
            nepal · demo build
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ fontSize: 86, fontWeight: 700, lineHeight: 0.9, letterSpacing: -2, maxWidth: 900 }}>
            Know what a college is actually like.
          </div>
          <div style={{ fontSize: 30, color: "#b7bda5", maxWidth: 820, lineHeight: 1.35 }}>
            Student reviews, program-level data, and evidence-backed summaries — every
            number traceable to its source.
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 16, borderTop: "2px solid #30322a", paddingTop: 26 }}>
          <div style={{ fontSize: 22, color: "#68ef3f", letterSpacing: 2, textTransform: "uppercase", fontWeight: 700 }}>
            * know before you join
          </div>
          <div style={{ marginLeft: "auto", fontSize: 20, color: "#7e8371" }}>
            Fictional institutions · demo content
          </div>
        </div>
      </div>
    ),
    size,
  );
}
