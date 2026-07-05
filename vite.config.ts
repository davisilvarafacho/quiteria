import { defineConfig } from "vitest/config";

export default defineConfig({
  server: {
    port: 5173,
    proxy: { "/api": { target: "http://localhost:3000", changeOrigin: true } },
  },
  test: {
    globals: true,
    environment: "node",
    environmentMatchGlobs: [["tests/web/**", "jsdom"]],
  },
});
