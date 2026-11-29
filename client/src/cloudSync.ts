import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { api } from "./api";

// Server-backed replacement for the original cloudSync.js: the original
// synced whole collections to an external Postgres endpoint (/api/state)
// with a localStorage cache. Here the same contract is served by this
// artifact's own database through the getState/saveState actions.

const LOCAL_PREFIX = "kas_bap_";
const SAVE_DEBOUNCE_MS = 800;
const POLL_INTERVAL_MS = 20000;

// TOKEN SESI LOGIN: diterbitkan server saat login, disimpan di perangkat,
// dan dikirim pada setiap tarikan / simpanan data. Server menolak akses
// data tanpa token yang valid.
const TOKEN_KEY = `${LOCAL_PREFIX}session_token`;

export function setSessionToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // penyimpanan tidak tersedia; sesi hanya berlaku selama halaman terbuka
  }
}

export function getSessionToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

type Setter = (value: never) => void;

const setters = new Map<string, Setter>();
const lastSynced = new Map<string, string>();
const pending = new Map<string, unknown>();
const statusListeners = new Set<() => void>();

let status: { state: "loading" | "saving" | "saved" | "offline"; lastSavedAt: Date | null } = {
  state: "loading",
  lastSavedAt: null,
};
let initialPullDone = false;
let saveTimer: ReturnType<typeof setTimeout> | null = null;
let inFlight = false;
let loadPromise: Promise<void> | null = null;

function setStatus(next: Partial<typeof status>) {
  status = { ...status, ...next };
  statusListeners.forEach((listener) => listener());
}

// Koleksi sensitif tidak disimpan sebagai cache lokal di perangkat:
// data pengguna, data rumah (nomor HP warga), konfigurasi (rekening
// bank), dan log audit hanya hidup di server dan di memori selama sesi.
// Cache lama dari versi sebelumnya ikut dibersihkan saat dibaca.
const NO_LOCAL_CACHE = new Set(["users", "houses", "systemConfig", "auditLogs"]);

function readLocal<T>(key: string, fallback: T): T {
  try {
    if (NO_LOCAL_CACHE.has(key)) {
      localStorage.removeItem(LOCAL_PREFIX + key);
      return fallback;
    }
    const saved = localStorage.getItem(LOCAL_PREFIX + key);
    return saved ? (JSON.parse(saved) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal(key: string, value: unknown) {
  try {
    if (NO_LOCAL_CACHE.has(key)) {
      localStorage.removeItem(LOCAL_PREFIX + key);
      return;
    }
    localStorage.setItem(LOCAL_PREFIX + key, JSON.stringify(value));
  } catch (error) {
    console.error(error);
  }
}

function scheduleFlush(delay = SAVE_DEBOUNCE_MS) {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => void flush(), delay);
}

async function flush() {
  if (!initialPullDone || inFlight || pending.size === 0) return;
  inFlight = true;
  const batch = new Map(pending);
  pending.clear();
  setStatus({ state: "saving" });
  try {
    await api.saveState({ items: Object.fromEntries(batch), token: getSessionToken() ?? undefined });
    batch.forEach((value, key) => lastSynced.set(key, JSON.stringify(value)));
    setStatus({ state: pending.size ? "saving" : "saved", lastSavedAt: new Date() });
  } catch (error) {
    console.error("Autosave ke database gagal:", error);
    batch.forEach((value, key) => {
      if (!pending.has(key)) pending.set(key, value);
    });
    setStatus({ state: "offline" });
    scheduleFlush(5000);
  } finally {
    inFlight = false;
    if (pending.size && status.state !== "offline") scheduleFlush();
  }
}

function queueSave(key: string, value: unknown) {
  if (lastSynced.get(key) === JSON.stringify(value)) {
    pending.delete(key);
    return;
  }
  pending.set(key, value);
  if (initialPullDone) {
    setStatus({ state: "saving" });
    scheduleFlush();
  }
}

async function pull(initial = false) {
  if (!initial && (pending.size || inFlight)) return;
  try {
    const { items } = await api.getState({ token: getSessionToken() ?? undefined });
    for (const [key, value] of Object.entries(items ?? {})) {
      const json = JSON.stringify(value);
      // Perubahan lokal yang belum tersimpan selalu menang atas hasil
      // tarikan server — jangan timpa data yang baru saja diubah pengguna.
      if (pending.has(key)) continue;
      if (lastSynced.get(key) === json) continue;
      lastSynced.set(key, json);
      writeLocal(key, value);
      setters.get(key)?.(value as never);
    }
    if (initial) {
      initialPullDone = true;
      setStatus({ state: pending.size ? "saving" : "saved" });
      if (pending.size) void flush();
    } else if (status.state === "offline") {
      setStatus({ state: "saved" });
    }
  } catch (error) {
    console.error("Gagal memuat data dari database:", error);
    if (initial) {
      loadPromise = null;
      setTimeout(() => void startCloudSync(), 5000);
    }
    setStatus({ state: "offline" });
  }
}

// Dipanggil tepat setelah login berhasil: token sesi baru sudah tersimpan,
// jadi tarik ulang seluruh data dari server dengan sesi tersebut.
export function refreshCloudSync() {
  loadPromise = null;
  void pull(true);
}

let started = false;
export function startCloudSync() {
  if (typeof window === "undefined") return loadPromise ?? Promise.resolve();
  if (!loadPromise) {
    loadPromise = pull(true);
  }
  if (started) return loadPromise;
  started = true;
  setInterval(() => {
    if (document.visibilityState === "visible" && initialPullDone) void pull();
  }, POLL_INTERVAL_MS);
  window.addEventListener("focus", () => {
    if (initialPullDone) void pull();
  });
  window.addEventListener("online", () => {
    if (initialPullDone) void flush();
    else void pull(true);
  });
  return loadPromise;
}

export function useCloudState<T>(key: string, fallback: T): [T, (next: T | ((prev: T) => T)) => void] {
  const [value, setValue] = useState<T>(() => readLocal<T>(key, fallback));
  // Nilai awal dari cache lokal TIDAK boleh antre untuk disimpan: antrean
  // itu ter-flush tepat setelah tarikan awal, sebelum nilai server sempat
  // diterapkan React, sehingga snapshot lokal yang basi (mis. kosong
  // setelah reset, atau dari perangkat lain) menimpa data server —
  // inilah yang menghapus riwayat setoran/tagihan dan meng-nol-kan
  // kas di bendahara. Hanya perubahan SETELAH mount yang disimpan.
  const mountedRef = useRef(false);

  useEffect(() => {
    setters.set(key, setValue as Setter);
    return () => {
      setters.delete(key);
    };
  }, [key]);

  useEffect(() => {
    writeLocal(key, value);
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    queueSave(key, value);
  }, [key, value]);

  return [value, setValue as (next: T | ((prev: T) => T)) => void];
}

export function useSessionState<T>(key: string, fallback: T): [T, (next: T) => void] {
  const storageKey = `${LOCAL_PREFIX}session_${key}`;
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? (JSON.parse(saved) as T) : fallback;
    } catch {
      return fallback;
    }
  });

  useEffect(() => {
    try {
      if (value === null || value === undefined) localStorage.removeItem(storageKey);
      else localStorage.setItem(storageKey, JSON.stringify(value));
    } catch (error) {
      console.error(error);
    }
  }, [storageKey, value]);

  return [value, setValue];
}

export function useSyncStatus() {
  return useSyncExternalStore(
    (listener) => {
      statusListeners.add(listener);
      return () => {
        statusListeners.delete(listener);
      };
    },
    () => status,
  );
}
