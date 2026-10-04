"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          background: "#fafafa",
          color: "#000000",
          fontFamily:
            "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
          display: "flex",
          minHeight: "100vh",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 12,
          textAlign: "center",
          padding: 24,
          margin: 0,
        }}
      >
        <h1 style={{ fontSize: 20, fontWeight: 700, letterSpacing: "-0.02em" }}>
          The campus is briefly offline
        </h1>
        <p style={{ fontSize: 14, color: "#969696", maxWidth: 320, lineHeight: 1.5 }}>
          A rendering error interrupted the feed. Try again in a moment.
        </p>
        <button
          onClick={reset}
          style={{
            marginTop: 12,
            height: 40,
            padding: "0 20px",
            borderRadius: 999,
            background: "#000000",
            color: "#fafafa",
            fontSize: 14,
            fontWeight: 600,
            border: "none",
            cursor: "pointer",
          }}
        >
          Try again
        </button>
      </body>
    </html>
  );
}
