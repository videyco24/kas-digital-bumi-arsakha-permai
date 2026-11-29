import type { VercelRequest, VercelResponse } from "@vercel/node";
import { z } from "zod";
import { saveState } from "./_lib/state.ts";

const requestSchema = z.object({
  items: z.record(z.string(), z.unknown()),
  token: z.string().max(256).optional(),
});

/**
 * POST /api/saveState — menyimpan perubahan satu atau beberapa koleksi
 * data aplikasi ke database. Wajib menyertakan token sesi login yang
 * valid. Batasan tulis per peran ditegakkan di server (lihat
 * api/_lib/state.ts); koleksi di luar wilayah peran dibuang.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  const parsed = requestSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    return res.status(400).json({ error: "Permintaan tidak valid." });
  }
  try {
    const result = await saveState(parsed.data);
    return res.status(200).json(result);
  } catch (err) {
    if (err instanceof Error && err.message.startsWith("Sesi tidak valid")) {
      return res.status(401).json({ error: err.message });
    }
    return res.status(500).json({
      error: err instanceof Error ? err.message : "Terjadi kesalahan server.",
    });
  }
}
