import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Not project code: tooling worktrees, and the approved design prototype
    // kept as a reference (campus-nepal 2).
    ".delta/**",
    ".impeccable/**",
    "campus-nepal 2/**",
  ]),
]);

export default eslintConfig;
