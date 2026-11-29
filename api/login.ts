import type { VercelRequest, VercelResponse } from "@vercel/node";
import { z } from "zod";
import { login } from "./_lib/state.js";

const requestSchema = z.object({
  username: z.string().min(1).max(64),
  password: z.string().min(1).max(128),
});

/**
 * POST /api/login — memeriksa username dan password terhadap akun
 * tersimpan di server; mengembalikan profil pengguna (tanpa password)
 * dan token sesi bila cocok. Kredensial salah mengembalikan ok:false.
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
    const result = await login(parsed.data);
    return res.status(200).json(result);
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : "Terjadi kesalahan server.",
    });
  }
}
