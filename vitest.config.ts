import { defineConfig } from "vitest/config";
import path from "node:path";
import { fileURLToPath } from "node:url";

const srcPath = fileURLToPath(new URL("./src", import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(srcPath),
    },
  },
  test: {
    environment: "jsdom",
    exclude: [
      "**/node_modules/**",
      "**/node_modules-stale-*/**",
      "**/.npm-cache/**",
      "**/dist/**",
      "**/dist-recovered/**",
    ],
    globals: true,
    setupFiles: "./src/test/setup.ts",
  },
});
