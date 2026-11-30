import { defineConfig } from "vite";
import { resolve } from "node:path";
export default defineConfig({
  optimizeDeps: { include: ["chess.js", "onnxruntime-web/wasm"] },
  build: {
    outDir: "../dist",
    emptyOutDir: true,
    rollupOptions: {
      input: Object.fromEntries(
        ["index", "play", "episode-1", "episode-2", "episode-3"].map((name) => [
          name,
          resolve("site", `${name}.html`),
        ]),
      ),
    },
  },
});
