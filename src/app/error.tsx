"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
        padding: 24,
        textAlign: "center",
      }}
    >
      <div className="brandMark" style={{ color: "#969696" }}>
        Campus <span>Nepal</span>
      </div>
      <h1 style={{ fontSize: 20, fontWeight: 700, letterSpacing: "-0.02em", margin: 0 }}>
        Something broke on our side
      </h1>
      <p style={{ color: "#969696", fontSize: 14, lineHeight: 1.5, maxWidth: 320, margin: 0 }}>
        The campus felt it too. Try again — it usually helps.
      </p>
      <button onClick={reset} className="ghostButton" style={{ marginTop: 8 }}>
        Try again
      </button>
    </main>
  );
}
