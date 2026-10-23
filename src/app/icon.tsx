import { ImageResponse } from "next/og";

export const size = { width: 512, height: 512 };
export const contentType = "image/png";

// The brand mark at icon size: the ink pennant on paper, matching the OG
// card's glyph. Modern browsers pick this over favicon.ico.
export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#fafafa",
        }}
      >
        <svg width="336" height="336" viewBox="0 0 24 24" fill="none">
          <path d="M5.5 21V3" stroke="#000" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M5.5 3.4 16 8.2l-10.5 4.6z" stroke="#000" strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M5.5 10.6 18.5 16 5.5 21z" stroke="#000" strokeWidth="1.9" strokeLinejoin="round" />
        </svg>
      </div>
    ),
    size,
  );
}
