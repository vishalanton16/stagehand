import { defineConfig } from "tsdown";

export default defineConfig({
  entry: "src/index.ts",
  format: ["esm"],
  platform: "node",
  target: "node22",
  dts: {
    eager: true,
    tsconfigRaw: {
      include: ["src/**/*.ts", "../shared/browser-api/src/**/*.ts"],
    },
    sourcemap: true,
  },
  sourcemap: true,
  outDir: "dist",
  // Prefer the ESM entry so the bundle includes only the W3C trace propagator and its helpers.
  inputOptions: { resolve: { mainFields: ["module", "main"] } },
  deps: {
    onlyBundle: [
      "@opentelemetry/core",
      "camelcase",
      "camelcase-keys",
      "change-case",
      "map-obj",
      "quick-lru",
      "snakecase-keys",
    ],
  },
  copy: [
    {
      from: "node_modules/@opentelemetry/core/LICENSE",
      to: "dist/licenses/opentelemetry-core",
    },
    {
      from: "../extension/artifacts/stagehand-extension.zip",
      to: "dist/assets",
    },
    {
      from: "../extension/artifacts/extension-build.json",
      to: "dist/assets",
    },
    {
      from: "../extension/dist",
      to: "dist",
      rename: "extension",
    },
  ],
  publint: true,
});
