// Logika bisnis Kas Digital — port dari server/src/actions.ts (versi Muse)
// menjadi fungsi polos untuk Vercel Serverless Functions. Aturan yang
// dipertahankan sama persis: token sesi, getState tanpa password,
// saveState dengan batasan tulis per peran di server, seed sekali saat
// kosong, audit log append-only, dan koleksi sensitif tidak dikirim ke
// akun Warga.

import { eq } from "drizzle-orm";
import type { BatchItem } from "drizzle-orm/batch";
import { z } from "zod";
import { getDb } from "./db.ts";
import * as schema from "./schema.ts";

export const STATE_KEYS = [
  "users",
  "houses",
  "bills",
  "incomes",
  "expenseRequests",
  "categories",
  "auditLogs",
  "cashSettlements",
  "systemConfig",
  "announcements",
  "bankBalanceEntries",
  "notifications",
] as const;

type StateKey = (typeof STATE_KEYS)[number];

// Seed data copied verbatim from the supplied source (src/App.jsx
// INITIAL_* constants and README default accounts).
const SEED: Record<StateKey, unknown> = {
  users: [
    { id: "usr-00", username: "superadmin", password: "admin123", name: "SuperAdmin System", role: "SUPERADMIN" },
    { id: "usr-01", username: "cece", password: "password123", name: "Bapak Cece", role: "KETUA" },
    { id: "usr-02", username: "rahman", password: "password123", name: "Rahman", role: "SEKRETARIS" },
    { id: "usr-03", username: "yana", password: "password123", name: "Yana", role: "BENDAHARA" },
    { id: "usr-04", username: "erus", password: "password123", name: "Erus", role: "PETUGAS" },
    { id: "usr-05", username: "tina", password: "password123", name: "Tina", role: "ADMIN" },
    { id: "usr-06", username: "budi", password: "password123", name: "Budi Santoso", role: "WARGA" },
    { id: "usr-07", username: "dewi", password: "password123", name: "Dewi Lestari", role: "WARGA" },
  ],
  houses: [
    { id: "h-1", block: "Blok A", number: "01", residentName: "Budi Santoso", phone: "081234567890", isMandatory: true, collector: "Erus" },
    { id: "h-2", block: "Blok A", number: "02", residentName: "Dewi Lestari", phone: "081987654321", isMandatory: true, collector: "Erus" },
    { id: "h-3", block: "Blok B", number: "05", residentName: "Ahmad Subagja", phone: "085712345678", isMandatory: true, collector: "Erus" },
  ],
  bills: [],
  incomes: [],
  expenseRequests: [],
  categories: [
    "Keamanan & Peronda",
    "Kebersihan & Sampah",
    "Perbaikan Infrastruktur",
    "Acara Warga",
    "Administrasi & ATK",
  ],
  auditLogs: [],
  cashSettlements: [],
  systemConfig: {
    defaultMonthlyFee: 5000,
    bankName: "Bank Mandiri",
    bankAccountNo: "123-456-7890",
    bankAccountHolder: "KAS PERUMAHAN BUMI ARSAKHA PERMAI",
    autoWaReminder: true,
    cashInHand: 0,
    bankBalance: 0,
  },
  announcements: [
    {
      id: "ann-1",
      text: "Selamat datang di Sistem Kas Digital Perumahan Bumi Arsakha Permai. Pembayaran iuran bulanan paling lambat tanggal 10 setiap bulannya.",
      updatedAt: "2026-10-01",
    },
  ],
  bankBalanceEntries: [],
  notifications: [],
};

const userSchema = z.object({
  id: z.string(),
  username: z.string(),
  ["password"]: z.string(),
  name: z.string(),
  role: z.string(),
});

// Profil pengguna yang aman dikirim ke klien: tanpa password. Password
// hanya hidup di database server dan tidak pernah dibagikan ke browser.
const publicUserSchema = z.object({
  id: z.string(),
  username: z.string(),
  name: z.string(),
  role: z.string(),
});

type StoredUser = z.infer<typeof userSchema>;
export type PublicUser = z.infer<typeof publicUserSchema>;

function toPublicUser(u: StoredUser): PublicUser {
  return { id: u.id, username: u.username, name: u.name, role: u.role };
}

// Koleksi users yang dibaca klien tidak boleh memuat password.
function stripPasswords(items: Record<string, unknown>): Record<string, unknown> {
  const users = items["users"];
  if (!Array.isArray(users)) return items;
  return {
    ...items,
    users: users.map((u) => {
      if (u && typeof u === "object" && "password" in u) {
        const { password: _removed, ...rest } = u as Record<string, unknown>;
        return rest;
      }
      return u;
    }),
  };
}

// ===== SESI LOGIN =====
// Token sesi diterbitkan saat login dan disimpan server-side pada baris
// khusus app_state (bukan bagian STATE_KEYS, jadi tidak pernah terkirim ke
// klien). getState & saveState menolak permintaan tanpa token sesi yang
// valid, sehingga data warga & kas tidak bisa dibaca / ditimpa anonim.
const SESSIONS_KEY = "_sessions";
const SESSION_MAX_AGE_MS = 30 * 24 * 3600 * 1000;

type SessionRecord = { userId: string; role: string; createdAt: number };

async function readSessions(): Promise<Record<string, SessionRecord>> {
  const db = getDb();
  const rows = await db
    .select()
    .from(schema.appState)
    .where(eq(schema.appState.key, SESSIONS_KEY))
    .limit(1);
  const row = rows[0];
  if (!row) return {};
  try {
    const parsed: unknown = JSON.parse(row.value);
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, SessionRecord>)
      : {};
  } catch {
    return {};
  }
}

async function writeSessions(sessions: Record<string, SessionRecord>): Promise<void> {
  const db = getDb();
  const value = JSON.stringify(sessions);
  await db
    .insert(schema.appState)
    .values({ key: SESSIONS_KEY, value })
    .onConflictDoUpdate({
      target: schema.appState.key,
      set: { value, updatedAt: new Date() },
    });
}

function newSessionToken(): string {
  const c = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
  if (c && typeof c.randomUUID === "function") {
    return `${c.randomUUID()}${c.randomUUID()}`.replaceAll("-", "");
  }
  let s = "";
  for (let i = 0; i < 8; i++) {
    s += Math.floor(Math.random() * 0xffffffff)
      .toString(16)
      .padStart(8, "0");
  }
  return s;
}

async function validSession(token: string | undefined): Promise<SessionRecord | null> {
  if (!token) return null;
  const sessions = await readSessions();
  const session = sessions[token];
  if (!session) return null;
  if (Date.now() - session.createdAt > SESSION_MAX_AGE_MS) return null;
  return session;
}

// ===== BATASAN PERAN =====
// Koleksi yang boleh DITULIS tiap peran lewat saveState, mengikuti gerbang
// peran pada tombol-tombol UI (catat pembayaran: SUPERADMIN/PETUGAS/
// BENDAHARA; setoran & saldo bank: SUPERADMIN/BENDAHARA; pengeluaran:
// pengurus inti; master & pengguna: SUPERADMIN/ADMIN). Penulisan di luar
// daftar ini dibuang server, jadi akun berperan rendah tidak bisa menimpa
// koleksi yang bukan wilayahnya.
const ALL_KEYS: readonly StateKey[] = STATE_KEYS;
const WRITE_KEYS_BY_ROLE: Record<string, readonly StateKey[]> = {
  SUPERADMIN: ALL_KEYS,
  ADMIN: ALL_KEYS,
  BENDAHARA: ALL_KEYS.filter((k) => k !== "users"),
  KETUA: ["expenseRequests", "notifications", "auditLogs"],
  SEKRETARIS: ["expenseRequests", "notifications", "auditLogs"],
  PETUGAS: ["bills", "incomes", "notifications", "auditLogs"],
  WARGA: ["notifications", "auditLogs"],
};

function writeKeysForRole(role: string): readonly StateKey[] {
  return WRITE_KEYS_BY_ROLE[role] ?? ["notifications", "auditLogs"];
}

// Batasi data yang DIBACA peran rendah:
// - WARGA tidak menerima nomor HP warga lain (hanya unitnya sendiri),
//   tidak menerima rincian rekening bank, dan tidak menerima log audit.
// - PETUGAS tidak menerima rincian rekening bank.
// Peran pengurus lain memakai data tersebut di layarnya masing-masing.
function scopeItemsForRole(
  items: Record<string, unknown>,
  session: SessionRecord,
): Record<string, unknown> {
  const role = session.role;
  if (role !== "WARGA" && role !== "PETUGAS") return items;
  const out: Record<string, unknown> = { ...items };

  const cfg = out["systemConfig"];
  if (cfg && typeof cfg === "object") {
    out["systemConfig"] = {
      ...(cfg as Record<string, unknown>),
      bankName: "",
      bankAccountNo: "",
      bankAccountHolder: "",
    };
  }

  if (role === "WARGA") {
    out["auditLogs"] = [];
    const users = Array.isArray(out["users"]) ? out["users"] : [];
    const me = users.find(
      (u) =>
        u &&
        typeof u === "object" &&
        (u as Record<string, unknown>)["id"] === session.userId,
    ) as Record<string, unknown> | undefined;
    const myName =
      typeof me?.["name"] === "string"
        ? (me["name"] as string).trim().toLowerCase()
        : "";
    const houses = out["houses"];
    if (Array.isArray(houses)) {
      out["houses"] = houses.map((h) => {
        if (!h || typeof h !== "object") return h;
        const rec = h as Record<string, unknown>;
        const resident =
          typeof rec["residentName"] === "string"
            ? (rec["residentName"] as string).trim().toLowerCase()
            : "";
        return myName && resident === myName ? rec : { ...rec, phone: "" };
      });
    }
  }
  return out;
}

// Log audit bersifat append-only: penggabungan berdasarkan id membuat
// peran yang tidak membaca log secara utuh (WARGA) tetap bisa menambahkan
// catatan aktivitasnya tanpa menghapus riwayat yang sudah ada.
function mergeAuditLogs(incoming: unknown, stored: unknown): unknown[] {
  const inc = Array.isArray(incoming) ? incoming : [];
  const sto = Array.isArray(stored) ? stored : [];
  const seen = new Set<string>();
  const merged: unknown[] = [];
  for (const entry of [...inc, ...sto]) {
    const id =
      entry && typeof entry === "object"
        ? String((entry as Record<string, unknown>)["id"] ?? "")
        : "";
    if (id && seen.has(id)) continue;
    if (id) seen.add(id);
    merged.push(entry);
    if (merged.length >= 1000) break;
  }
  return merged;
}

async function readStoredUsers(): Promise<StoredUser[]> {
  const db = getDb();
  const rows = await db
    .select()
    .from(schema.appState)
    .where(eq(schema.appState.key, "users"))
    .limit(1);
  const row = rows[0];
  if (!row) return [];
  try {
    const parsed = z.array(userSchema).safeParse(JSON.parse(row.value));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}

async function ensureSeeded(): Promise<void> {
  const db = getDb();
  const existing = await db
    .select({ key: schema.appState.key })
    .from(schema.appState)
    .limit(1);
  if (existing.length > 0) return;
  const statements: BatchItem<"sqlite">[] = STATE_KEYS.map((key) =>
    db.insert(schema.appState).values({
      key,
      value: JSON.stringify(SEED[key]),
    }),
  );
  const [first, ...rest] = statements;
  if (first) await db.batch([first, ...rest]);
}

async function readAll(): Promise<Record<string, unknown>> {
  const db = getDb();
  const rows = await db.select().from(schema.appState);
  const items: Record<string, unknown> = {};
  for (const row of rows) {
    try {
      items[row.key] = JSON.parse(row.value);
    } catch {
      items[row.key] = null;
    }
  }
  return items;
}

// ===== OPERASI API =====

export async function getState(args: {
  token?: string;
}): Promise<{ items: Record<string, unknown> }> {
  await ensureSeeded();
  const session = await validSession(args.token);
  if (!session) return { items: {} };
  const all = await readAll();
  const items: Record<string, unknown> = {};
  for (const key of STATE_KEYS) {
    if (key in all) items[key] = all[key];
  }
  return { items: scopeItemsForRole(stripPasswords(items), session) };
}

export async function saveState(args: {
  items: Record<string, unknown>;
  token?: string;
}): Promise<{ ok: true; saved: string[] }> {
  await ensureSeeded();
  const session = await validSession(args.token);
  if (!session) {
    throw new Error("Sesi tidak valid atau sudah berakhir. Silakan masuk kembali.");
  }
  const db = getDb();
  const allowed = writeKeysForRole(session.role) as readonly string[];
  const entries = Object.entries(args.items).filter(
    ([key]) =>
      (STATE_KEYS as readonly string[]).includes(key) && allowed.includes(key),
  );
  if (entries.length === 0) return { ok: true as const, saved: [] };
  // Log audit digabung (append-only), bukan ditimpa: peran yang tidak
  // membaca log secara utuh tidak boleh menghapus riwayat yang ada.
  const auditIdx = entries.findIndex(([key]) => key === "auditLogs");
  if (auditIdx >= 0) {
    const storedAll = await readAll();
    entries[auditIdx] = [
      "auditLogs",
      mergeAuditLogs(entries[auditIdx]?.[1], storedAll["auditLogs"]),
    ];
  }
  // Klien tidak lagi menerima password (lihat getState), jadi saat
  // koleksi users disimpan, akun yang password-nya kosong / tidak
  // disertakan mewarisi password tersimpan berdasarkan id. Password
  // baru yang memang diisi admin tetap dipakai apa adanya.
  const usersIdx = entries.findIndex(([key]) => key === "users");
  if (usersIdx >= 0 && Array.isArray(entries[usersIdx]?.[1])) {
    const stored = await readStoredUsers();
    const storedPw = new Map(stored.map((u) => [u.id, u.password]));
    const merged = (entries[usersIdx][1] as unknown[]).map((u) => {
      if (u && typeof u === "object") {
        const rec = u as Record<string, unknown>;
        const pw = typeof rec["password"] === "string" ? rec["password"] : "";
        if (!pw && typeof rec["id"] === "string" && storedPw.has(rec["id"])) {
          return { ...rec, password: storedPw.get(rec["id"]) };
        }
      }
      return u;
    });
    entries[usersIdx] = ["users", merged];
  }
  const statements: BatchItem<"sqlite">[] = entries.map(([key, value]) =>
    db
      .insert(schema.appState)
      .values({ key, value: JSON.stringify(value ?? null) })
      .onConflictDoUpdate({
        target: schema.appState.key,
        set: { value: JSON.stringify(value ?? null), updatedAt: new Date() },
      }),
  );
  const [first, ...rest] = statements;
  if (first) await db.batch([first, ...rest]);
  return { ok: true as const, saved: entries.map(([key]) => key) };
}

export async function login(args: {
  username: string;
  password: string;
}): Promise<{ ok: boolean; user: PublicUser | null; token: string | null }> {
  await ensureSeeded();
  const users = await readStoredUsers();
  const wanted = args.username.trim().toLowerCase();
  const found = users.find(
    (u) => u.username.toLowerCase() === wanted && u.password === args.password,
  );
  if (!found) return { ok: false, user: null, token: null };
  // Terbitkan token sesi baru (sesi kedaluwarsa dibersihkan, maks 100).
  const nowMs = Date.now();
  const existing = await readSessions();
  const fresh: Record<string, SessionRecord> = {};
  for (const [t, s] of Object.entries(existing)) {
    if (nowMs - s.createdAt < SESSION_MAX_AGE_MS) fresh[t] = s;
  }
  const token = newSessionToken();
  fresh[token] = { userId: found.id, role: found.role, createdAt: nowMs };
  const capped = Object.entries(fresh)
    .sort((a, b) => b[1].createdAt - a[1].createdAt)
    .slice(0, 100);
  await writeSessions(Object.fromEntries(capped));
  return { ok: true, user: toPublicUser(found), token };
}

export async function logout(args: { token?: string }): Promise<{ ok: true }> {
  if (args.token) {
    const sessions = await readSessions();
    if (args.token in sessions) {
      delete sessions[args.token];
      await writeSessions(sessions);
    }
  }
  return { ok: true as const };
}

export async function seedIfEmpty(): Promise<{ seeded: boolean }> {
  const db = getDb();
  const existing = await db
    .select({ key: schema.appState.key })
    .from(schema.appState)
    .limit(1);
  if (existing.length > 0) return { seeded: false };
  await ensureSeeded();
  return { seeded: true };
}
