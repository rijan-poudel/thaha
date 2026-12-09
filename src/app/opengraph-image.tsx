import { ImageResponse } from "next/og";

export const alt = "Campus Nepal — Portfolio demo";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Monochrome OG card: paper canvas, ink type, one pennant mark.
export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 18,
          background: "#fafafa",
          color: "#000",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <svg width="72" height="72" viewBox="0 0 24 24" fill="none">
          <path d="M5.5 21V3" stroke="#000" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M5.5 3.4 16 8.2l-10.5 4.6z" stroke="#000" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M5.5 10.6 18.5 16 5.5 21z" stroke="#000" strokeWidth="1.7" strokeLinejoin="round" />
        </svg>
        <div style={{ display: "flex", fontSize: 76, fontWeight: 700, letterSpacing: "-0.03em" }}>
          Campus Nepal
        </div>
        <div style={{ display: "flex", fontSize: 30, color: "#969696" }}>
          Portfolio demo · Fictional sample data
        </div>
      </div>
    ),
    size,
  );
}
