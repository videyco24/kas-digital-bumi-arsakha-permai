import type { VercelRequest, VercelResponse } from "@vercel/node";
import { z } from "zod";
import { logout } from "./_lib/state.ts";

const requestSchema = z.object({ token: z.string().max(256).optional() });

/**
 * POST /api/logout — mengakhiri sesi login: token sesi dihapus di server
 * sehingga tidak bisa dipakai lagi.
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
    const result = await logout(parsed.data);
    return res.status(200).json(result);
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : "Terjadi kesalahan server.",
    });
  }
}
