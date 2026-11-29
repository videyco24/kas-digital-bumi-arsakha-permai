import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Build Vite standar (menggantikan client/build.mjs dari SDK Muse).
// Root aplikasi: client/ (React 19 + Tailwind 4). Hasil build: dist/
// di root repo — direktori yang disajikan Vercel sebagai situs statis,
// sementara api/ berjalan sebagai Vercel Serverless Functions.
export default defineConfig({
  root: "client",
  publicDir: "public",
  plugins: [react(), tailwindcss()],
  build: {
    outDir: "../dist",
    emptyOutDir: true,
  },
  server: {
    // Saat pengembangan lokal: /api diteruskan ke server API lokal
    // (scripts/dev-server.ts, port 3001).
    proxy: {
      "/api": "http://localhost:3001",
    },
  },
});
