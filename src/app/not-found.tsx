import Link from "next/link";

export default function NotFound() {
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
      <div className="brandMark" style={{ color: "var(--muted)" }}>
        Campus <span>Nepal</span>
      </div>
      <h1 style={{ fontSize: 20, fontWeight: 700, letterSpacing: "-0.02em", margin: 0 }}>
        This page went offline
      </h1>
      <p style={{ color: "var(--muted)", fontSize: 14, lineHeight: 1.5, maxWidth: 320, margin: 0 }}>
        The link may be broken, or the page may have been moved. The feed,
        however, is very much online.
      </p>
      <Link href="/" className="ghostButton" style={{ marginTop: 8 }}>
        Back to the feed
      </Link>
    </main>
  );
}
