# Kas Digital Bumi Arsakha Permai

Aplikasi kas digital untuk Perumahan Bumi Arsakha Permai — Lembursawah,
Kecamatan Cicantayan, Sukabumi. Versi ini diadaptasi dari ekspor Muse
supaya bisa di-deploy ke **Vercel** dengan database **Turso (libSQL)**.

Fitur: Dashboard Kas, Data Warga & Rumah, Penarikan Iuran Rp5.000/bulan
dengan kwitansi resmi (PDF), Setoran & Rekonsiliasi Kas, Pengeluaran Kas
dengan persetujuan berjenjang Ketua → Sekretaris → Bendahara, Laporan
Keuangan (PDF), Kontrol Master, Audit Log, notifikasi per peran, tema
cerah/gelap, serta Backup & Import data (JSON).

## Arsitektur

- `client/` — antarmuka web (React 19 + Tailwind CSS 4, Plus Jakarta Sans),
  di-build dengan Vite menjadi situs statis di `dist/`.
- `api/` — Vercel Serverless Functions (Node): `getState`, `saveState`,
  `login`, `logout`, `seedIfEmpty`. Logika bersama ada di `api/_lib/`
  (koneksi Turso, skema, aturan sesi & peran).
- Database: **Turso (libSQL)** — satu tabel key-value `app_state` untuk
  12 koleksi (users, houses, bills, incomes, expenseRequests, categories,
  auditLogs, cashSettlements, systemConfig, announcements,
  bankBalanceEntries, notifications). Migrasi SQLite di `drizzle/` tetap
  dipakai apa adanya.
- `DATA-PLAN.md` — catatan model data aplikasi.

Keamanan yang dipertahankan dari versi asli: login memakai token sesi
(30 hari), password tidak pernah dikirim ke browser, `saveState`
dibatasi per peran di server, log audit bersifat append-only (tidak
pernah ditimpa), dan akun Warga tidak menerima nomor HP warga lain,
rincian rekening bank, atau log audit.

## Deploy ke Vercel

1. Buat database di [Turso](https://turso.tech) dan salin URL serta
   token-nya.
2. Push repo ini ke GitHub, lalu di Vercel: **Add New → Project →
   Import** repo tersebut.
3. Di Vercel, isi **Environment Variables**:
   - `TURSO_DATABASE_URL` — mis. `libsql://nama-database-username.turso.io`
   - `TURSO_AUTH_TOKEN` — token database Turso
4. Deploy. `vercel.json` sudah mengatur build agar migrasi database
   (`npm run db:migrate`) berjalan dulu, baru build client.
5. (Opsional) Arahkan domain sendiri lewat **Cloudflare**: tambahkan
   domain di Vercel, lalu atur DNS di Cloudflare (proxy) ke alamat
   deployment Vercel.

## Pengembangan lokal

```bash
npm install
cp .env.example .env   # isi TURSO_DATABASE_URL (boleh file: URL lokal)
npm run db:migrate     # membuat tabel app_state
npm run dev:api        # server API lokal di http://localhost:3001
npm run dev            # client Vite di http://localhost:5173 (proxy /api)
```

Perintah lain: `npm run build` (production build client),
`npm run typecheck` (cek tipe client + api).

## ⚠️ WAJIB: ganti semua password default sebelum dibagikan

Data awal diisi otomatis saat database masih kosong (8 akun, 3 unit
rumah, 5 kategori, konfigurasi, 1 pengumuman). Akun bawaan memakai
password default yang tercantum di bawah ini — **ganti semuanya**
lewat menu pengguna setelah login pertama, sebelum aplikasi dibagikan
ke siapa pun:

- SuperAdmin — `superadmin` / `admin123`
- Ketua — `cece` / `password123`
- Sekretaris — `rahman` / `password123`
- Bendahara — `yana` / `password123`
- Petugas — `erus` / `password123`
- Admin — `tina` / `password123`
- Warga — `budi` / `password123` dan `dewi` / `password123`

## Data live & yang tidak disertakan

Repo ini hanya berisi **data awal (seed)**. Data asli yang sudah
dipakai di Muse TIDAK ikut di sini. Supaya tidak hilang, sebelum
pindah: unduh **Backup JSON** dari aplikasi lama (menu Backup &
Import), lalu import ke aplikasi yang sudah ter-deploy. Kalau tidak,
aplikasi baru mulai dari seed kosong.

File database (`app.db`) **tidak** disertakan dan **tidak boleh**
diunggah ke GitHub — berisi data asli warga (nama, nomor HP, riwayat
pembayaran). `.gitignore` sudah menahannya, bersama `.env` dan
`node_modules/`.
