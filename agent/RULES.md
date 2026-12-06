# Aturan Security Agent

Agent ini menjaga **keamanan, kestabilan, dan mencegah malfungsi** di 5 sistem
(villa, Mkhsistem/MK Connect, mkh-properti, loonars, Istri), dengan syarat
**tidak membebani server**.

## 1. Agent hanya membaca & melapor

- Tidak pernah mematikan/menghapus cron, mengubah data, mengubah konfigurasi,
  atau deploy. Semua tindakan perbaikan diputuskan owner.
- Tidak pernah memanggil endpoint cron, webhook, atau API yang mengubah
  sesuatu. Hanya `GET` ke halaman/health check publik.
- Akses database lewat role `security_agent_ro` yang hanya boleh menjalankan
  satu fungsi, `security_agent.snapshot()`. Fungsi itu mengembalikan angka dan
  nama (cron, tabel, fungsi), **tanpa** email, IP, nomor HP, atau data tamu.

## 2. Batas beban (dijaga di `config.json` dan workflow)

| Aturan | Nilai |
|---|---|
| Di mana agent berjalan | Server GitHub Actions, bukan server Loonars/Vercel/Supabase |
| Frekuensi | quick tiap 3 jam · daily 1×/hari 04:47 WITA · weekly Senin 05:17 WITA |
| Request HTTP ke produksi per run | maks 12, **berurutan** (tidak paralel) |
| Timeout / retry per request | 10 detik / maks 1× ulang, jeda 3 detik |
| Ukuran respons yang dibaca | maks ±64 KB, sisanya diputus |
| Query database per run | **1 per database** (`snapshot()`), `statement_timeout` 5 detik |
| Koneksi database | maks 2 untuk role agent, langsung ditutup sesudah query |
| Riwayat cron yang dibaca | maks 7 hari terakhir (sesuai prune harian yang sudah ada) |
| Run bersamaan | maks 1 (`concurrency`), maks 15 menit per run |
| Scan repo & `npm audit` | di runner GitHub, dari salinan repo; `npm audit --package-lock-only` tidak memasang apa pun |

Perkiraan beban: ±8 run quick/hari × (4 GET + 2 query) ≈ **32 GET + 16 query
ringan per hari** di seluruh sistem. Sebagai pembanding, satu cron
`*/1 * * * *` saja sudah 1.440 eksekusi/hari.

## 3. Apa yang dicek

| Mode | Pemeriksaan |
|---|---|
| quick | Uptime & `/api/health` · cron pg_cron gagal / macet (tidak jalan sesuai jadwal) · error 5xx/timeout panggilan HTTP dari cron (pg_net) · tabel `public` tanpa RLS · lonjakan login gagal (brute force) |
| daily | + cron **nonaktif** yang masih terdaftar · cron **aktif yang memanggil fungsi/rute yang sudah dihapus** · cron Vercel yang menunjuk rute hilang · rute `api/cron/*` yang tidak dijadwalkan di mana pun · workflow GitHub terjadwal yang gagal · kebocoran rahasia di repo (service_role key, private key, token) |
| daily (lanjutan) | + kesegaran `knowledge/` (1 request GitHub compare per repo) |
| weekly | + `npm audit` dependensi produksi (celah kritis/tinggi) + perbarui `knowledge/generated/` dari kode (commit otomatis, hanya bila repo private) |

## 4. Tingkat temuan & notifikasi

| Tingkat | Contoh | Akibat |
|---|---|---|
| 🔴 KRITIS | situs mati, rahasia bocor, cron gagal berulang | job **merah** → GitHub mengirim email |
| 🟠 TINGGI | cron macet, tabel tanpa RLS, cron menembak rute hilang, ≥5% panggilan HTTP gagal | masuk issue laporan |
| 🟡 SEDANG | situs lambat, celah dependensi tinggi | masuk issue laporan |
| 🔵 RENDAH / ⚪ INFO | cron nonaktif menumpuk, rute cron yatim | hanya di issue, tanpa komentar baru |

- Satu issue saja (`🛡️ Laporan Security Agent`, label `security-agent`) yang
  isinya diperbarui tiap run. Komentar baru (= notifikasi) **hanya** bila daftar
  temuan ≥ SEDANG berubah — tidak ada spam tiap 3 jam.
- Bila repo ini **publik**, detail temuan disembunyikan otomatis dan issue
  tidak dibuat (supaya celah tidak diumumkan ke orang luar).

## 5. Menambah / mengubah pemeriksaan

- Tambah situs: `config.json → healthChecks` (jaga total ≤ `maxHttpRequestsPerRun`).
- Fungsi SQL pembungkus HTTP baru (seperti `automation_post`):
  `config.json → cronHelpers`.
- Jangan menambah pemeriksaan yang menulis ke produksi, memanggil API berbayar
  (AI, WhatsApp), atau query tanpa batas waktu/baris.
