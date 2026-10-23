/**
 * The route-level stand-in: the shell (sidebar, panel chrome) stays mounted
 * while the anchor page streams in, and this fills the panel body with the
 * feed's own geometry — no spinner, no blank card. Pure markup, so it is on
 * screen the instant the navigation starts.
 */
export default function Loading() {
  return (
    <div className="feedSkeleton" aria-hidden="true">
      <div className="skelRow">
        <span className="skelCircle" />
        <span className="skelBar" style={{ width: "55%" }} />
      </div>
      <div className="skelRow" style={{ justifyContent: "center", gap: 32, padding: "10px 0" }}>
        <span className="skelBar" style={{ width: 52 }} />
        <span className="skelBar" style={{ width: 72 }} />
      </div>
      {[92, 70, 84].map((line, i) => (
        <div className="skelRow" key={i} style={{ alignItems: "flex-start" }}>
          <span className="skelCircle" />
          <span className="skelCol">
            <span className="skelBar" style={{ width: "32%" }} />
            <span className="skelBar" style={{ width: `${line}%` }} />
            <span className="skelBar" style={{ width: `${Math.max(40, line - 30)}%` }} />
          </span>
        </div>
      ))}
    </div>
  );
}
