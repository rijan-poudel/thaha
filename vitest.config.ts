import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
  resolve: {
    alias: {
      "@": path.resolve("./src"),
      // The server-only/client-only markers throw outside their intended
      // bundler conditions; under plain Node (vitest) they're stubbed out.
      "server-only": path.resolve("./src/test/empty-module.ts"),
      "client-only": path.resolve("./src/test/empty-module.ts"),
    },
  },
});
