import type { VercelRequest, VercelResponse } from "@vercel/node";
import { z } from "zod";
import { getState } from "./_lib/state.js";

const requestSchema = z.object({ token: z.string().max(256).optional() });

/**
 * POST /api/getState — memuat seluruh data aplikasi dari database.
 * Wajib menyertakan token sesi login yang valid; tanpa sesi yang valid
 * tidak ada data yang dikembalikan.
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
    const result = await getState(parsed.data);
    return res.status(200).json(result);
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : "Terjadi kesalahan server.",
    });
  }
}
