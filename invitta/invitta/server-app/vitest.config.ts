import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    env: { AUTH_SECRET: "test-secret-at-least-16-chars" },
    // PGlite boots a WASM Postgres per test file; give the first start some room.
    hookTimeout: 30_000,
    testTimeout: 30_000,
  },
});
