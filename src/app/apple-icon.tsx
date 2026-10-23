import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// iOS home-screen icon — filled ink glyph on paper so it reads at small
// sizes next to full-color app icons.
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#000000",
        }}
      >
        <svg width="118" height="118" viewBox="0 0 24 24" fill="none">
          <path d="M5.5 21V3" stroke="#fafafa" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M5.5 3.4 16 8.2l-10.5 4.6z" stroke="#fafafa" strokeWidth="2.1" strokeLinejoin="round" />
          <path d="M5.5 10.6 18.5 16 5.5 21z" stroke="#fafafa" strokeWidth="2.1" strokeLinejoin="round" />
        </svg>
      </div>
    ),
    size,
  );
}
