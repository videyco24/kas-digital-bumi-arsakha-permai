import { createClient } from "@libsql/client";
import { drizzle, type LibSQLDatabase } from "drizzle-orm/libsql";
import * as schema from "./schema.js";

let db: LibSQLDatabase<typeof schema> | null = null;

/**
 * Koneksi drizzle ke Turso (libSQL). Kredensial berasal dari environment
 * variable — di Vercel diisi lewat Project Settings → Environment
 * Variables, secara lokal lewat file .env.
 *
 * Untuk pengujian lokal, TURSO_DATABASE_URL boleh berupa file: URL,
 * mis. `file:/tmp/kas-digital-test.db`.
 */
export function getDb(): LibSQLDatabase<typeof schema> {
  if (db) return db;
  const url = process.env.TURSO_DATABASE_URL;
  if (!url) {
    throw new Error(
      "TURSO_DATABASE_URL belum diatur. Isi dari .env (lokal) atau dari pengaturan Environment Variables di Vercel.",
    );
  }
  const authToken = process.env.TURSO_AUTH_TOKEN || undefined;
  db = drizzle(createClient({ url, authToken }), { schema });
  return db;
}
