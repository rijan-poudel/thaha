import { describe, it, expect, afterEach } from "vitest";
import { buildCsp, generateNonce } from "./csp";

const REAL_ENV = process.env.NODE_ENV;
const setEnv = (value: string) => {
  (process.env as { NODE_ENV?: string }).NODE_ENV = value;
};
afterEach(() => {
  setEnv(REAL_ENV ?? "test");
});

describe("buildCsp", () => {
  it("pins script-src to the request nonce with strict-dynamic — no unsafe-inline", () => {
    setEnv("production");
    const csp = buildCsp(generateNonce());
    const script = csp.split("; ").find((d) => d.startsWith("script-src"))!;
    expect(script).toContain("'strict-dynamic'");
    expect(script).toMatch(/'nonce-[A-Za-z0-9+/=]+'/);
    expect(script).not.toContain("'unsafe-inline'");
    expect(script).not.toContain("'unsafe-eval'");
  });

  it("adds unsafe-eval only in development (React dev tooling)", () => {
    setEnv("development");
    expect(buildCsp(generateNonce())).toContain("'unsafe-eval'");
  });

  it("keeps inline styles allowed (deliberate — motion/style attributes)", () => {
    const style = buildCsp(generateNonce())
      .split("; ")
      .find((d) => d.startsWith("style-src"))!;
    expect(style).toContain("'unsafe-inline'");
  });

  it("locks down the classics", () => {
    const csp = buildCsp(generateNonce());
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("base-uri 'self'");
    expect(csp).toContain("form-action 'self'");
  });

  it("generates a distinct nonce per call", () => {
    expect(generateNonce()).not.toBe(generateNonce());
  });
});
