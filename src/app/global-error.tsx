"use client";

export default function GlobalError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          background: "#faf7f2",
          color: "#26231f",
          fontFamily: "system-ui, sans-serif",
          display: "flex",
          minHeight: "100vh",
          alignItems: "center",
          justifyContent: "center",
          padding: "2rem",
        }}
      >
        <div style={{ maxWidth: "460px" }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              background: "#e8531a",
              color: "#1c1916",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 30,
              fontWeight: 700,
            }}
          >
            थ
          </div>
          <h1 style={{ fontSize: "40px", fontWeight: 800, letterSpacing: "-0.03em", margin: "20px 0 8px" }}>
            Something broke.
          </h1>
          <p style={{ margin: 0, fontSize: "17px", color: "#6b655c" }}>
            Nothing stored, nothing lost — try again.
          </p>
          <button
            onClick={retry}
            style={{
              marginTop: "20px",
              background: "#e8531a",
              color: "#1c1916",
              border: "none",
              borderRadius: 999,
              padding: "12px 24px",
              fontWeight: 700,
              fontSize: 15,
              cursor: "pointer",
            }}
          >
            Try again
          </button>
          {error?.digest && (
            <p style={{ marginTop: "16px", fontFamily: "monospace", fontSize: "12px", opacity: 0.6 }}>
              digest: {error.digest}
            </p>
          )}
        </div>
      </body>
    </html>
  );
}
