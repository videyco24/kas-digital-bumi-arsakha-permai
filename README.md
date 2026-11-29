# Kas Digital Bumi Arsakha Permai

Aplikasi kas digital untuk Perumahan Bumi Arsakha Permai — Lembursawah,
Kecamatan Cicantayan, Sukabumi.

Fitur: Dashboard Kas, Data Warga & Rumah, Penarikan Iuran Rp5.000/bulan
dengan kwitansi resmi (PDF), Setoran & Rekonsiliasi Kas, Pengeluaran Kas
dengan persetujuan berjenjang Ketua → Sekretaris → Bendahara, Laporan
Keuangan (PDF), Kontrol Master, Audit Log, notifikasi per peran, tema
cerah/gelap, serta Backup & Import data (JSON).

## Struktur

- `client/` — antarmuka web (React 19 + Tailwind CSS 4, Plus Jakarta Sans)
- `server/` — logika server (Bun + drizzle-orm + SQLite)
- `drizzle/` — migrasi database (SQL)
- `DATA-PLAN.md` — catatan model data aplikasi
- `space.json` — metadata aplikasi di Muse

## Menjalankan

Proyek ini diekspor dari Muse (aplikasi web fullstack). Perintah yang
tersedia:

```bash
bun install
bun run build        # build server lalu client
bun run typecheck    # cek tipe client + server
```

Catatan: `package.json` memakai `@hatch/space-sdk` sebagai dependensi
`file:` dari runtime Muse, dan database SQLite dikelola oleh runtime
tersebut. Menjalankan proyek ini di luar Muse memerlukan penyesuaian
pada bagian itu (ganti/implementasikan ulang lapisan penyimpanan
`@hatch/space-sdk` dan koneksi database SQLite).

## Data awal

Saat pertama dibuka, aplikasi mengisi data awal secara otomatis:
8 akun pengguna, 3 unit rumah, 5 kategori pengeluaran, dan 1 pengumuman.

Akun bawaan (ganti kata sandinya sebelum dipakai bersama):

- SuperAdmin — `superadmin` / `admin123`
- Ketua — `cece` / `password123`
- Sekretaris — `rahman` / `password123`
- Bendahara — `yana` / `password123`
- Petugas — `erus` / `password123`
- Admin — `tina` / `password123`
- Warga — `budi` / `password123` dan `dewi` / `password123`

## Yang tidak disertakan

File database (`app.db`) **tidak** disertakan dalam ekspor ini, karena
berisi data asli warga (nama, nomor HP, riwayat pembayaran). Jangan
pernah mengunggah database asli ke GitHub. Data awal di atas akan
terisi otomatis saat aplikasi pertama kali dibuka.
