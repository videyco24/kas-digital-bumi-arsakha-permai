// Klien HTTP polos untuk API Vercel (/api/*). Antarmukanya sama persis
// dengan action client lama (getState/saveState/login/logout) supaya
// cloudSync.ts dan App.tsx tidak perlu berubah — hanya transportnya yang
// diganti dari SDK Muse menjadi fetch biasa.

export interface PublicUser {
  id: string;
  username: string;
  name: string;
  role: string;
}

async function post<T>(path: string, args: unknown): Promise<T> {
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(args ?? {}),
  });
  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (!res.ok) {
    const message =
      data &&
      typeof data === "object" &&
      "error" in data &&
      typeof (data as { error?: unknown }).error === "string"
        ? (data as { error: string }).error
        : `Permintaan ${path} gagal (HTTP ${res.status}).`;
    throw new Error(message);
  }
  return data as T;
}

export const api = {
  getState: (args: { token?: string }) =>
    post<{ items: Record<string, unknown> }>("/api/getState", args),
  saveState: (args: { items: Record<string, unknown>; token?: string }) =>
    post<{ ok: true; saved: string[] }>("/api/saveState", args),
  login: (args: { username: string; password: string }) =>
    post<{ ok: boolean; user: PublicUser | null; token: string | null }>(
      "/api/login",
      args,
    ),
  logout: (args: { token?: string }) => post<{ ok: true }>("/api/logout", args),
};
