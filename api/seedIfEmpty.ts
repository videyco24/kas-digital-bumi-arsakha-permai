import type { VercelRequest, VercelResponse } from "@vercel/node";
import { seedIfEmpty } from "./_lib/state.js";

/**
 * POST /api/seedIfEmpty — mengisi data awal bawaan dari proyek asli
 * (8 akun, 3 unit rumah, 5 kategori, konfigurasi, 1 pengumuman) hanya
 * bila database masih kosong. Biasanya tidak perlu dipanggil manual:
 * getState/login/saveState sudah mengisi seed otomatis saat kosong.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  try {
    const result = await seedIfEmpty();
    return res.status(200).json(result);
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : "Terjadi kesalahan server.",
    });
  }
}
