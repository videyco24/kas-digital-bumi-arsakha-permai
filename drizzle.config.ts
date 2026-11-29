import { defineConfig } from "drizzle-kit";

// Migrasi di drizzle/ tetap dipakai apa adanya (SQLite, kompatibel
// dengan Turso/libSQL). Jalankan dengan `npm run db:migrate` setelah
// TURSO_DATABASE_URL dan TURSO_AUTH_TOKEN diatur.
export default defineConfig({
  schema: "./api/_lib/schema.ts",
  out: "./drizzle",
  dialect: "turso",
  dbCredentials: {
    url: process.env.TURSO_DATABASE_URL ?? "",
    authToken: process.env.TURSO_AUTH_TOKEN,
  },
});
