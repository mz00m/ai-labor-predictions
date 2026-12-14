import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  // Next preserves JSX. Let Vitest compile it so components and the renderer share React.
  oxc: { jsx: { runtime: "automatic" } },
  test: {
    environment: "node",
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
