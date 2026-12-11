import path from "path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const __dirname = import.meta.dirname;

// Relative base so the build works from any GitHub Pages path
// (https://<user>.github.io/<repo>/) as well as from a custom domain.
export default defineConfig({
  base: "./",
  plugins: [react()],
  server: { port: 3000 },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    // Older phones (iOS 14+, Android Chrome 87+) still get working JavaScript.
    target: ["es2020", "safari14", "chrome87", "firefox78", "edge88"],
    outDir: path.resolve(__dirname, "dist"),
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.endsWith("book-core.json")) return "book-core";
          const section = id.match(/book-section-([1-7])\.json$/);
          if (section) return `book-${section[1]}`;
          return undefined;
        },
      },
    },
  },
});
