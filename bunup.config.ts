import { defineConfig } from "bunup";

export default defineConfig({
  entry: ["src/cli.ts", "src/index.ts"],
  outDir: "dist",
  clean: true,
  dts: false,
  target: "node",
  format: ["esm"],
  splitting: false,
  sourcemap: true,
});
