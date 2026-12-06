# Villa — Loonars Private Living (PL) & Excellent Living (EL)

_Diverifikasi 2026-12-06 · repo `villa` commit `ac249ab` · inventaris lengkap: [../generated/villa.md](../generated/villa.md)_

## Untuk apa
Operasional villa: front desk (check-in/out, QRIS), booking, housekeeping &
amenities, manager/Kapten FO, keuangan (`/finance`, tutup buku), portal
investor (laporan, bagi hasil, dividen), harga dinamis AI, chat tamu, CCTV.
Dua properti: **PL** (Private Living) dan **EL** (Excellent Living, dibuka 16 Nov 2026).

## Peran pengguna
`admin` (Business Owner), `receptionist`, `manager`, `kapten_fo`, `finance`,
`owner` (= investor). Sumber: `src/lib/types.ts`, `docs/project-memory/PROJECT_CONTEXT.md`.
Sejak 2026-11-26 login villa memakai akun karyawan MK Connect (migrasi `20261126000001`).

## Teknologi & letak kode
- Next.js 15 (App Router) di `src/app/` — halaman per peran: `admin/`, `front-desk/`, `investor/`, `manager/`, `kapten-fo/`, `finance/`, `excellent/`.
- **Logika bisnis utama ada di Edge Function `villa-api`** (Deno, satu file besar):
  `supabase/functions/villa-api/index.ts`. Browser memanggilnya dengan header `x-villa-token` (token HMAC, 7 hari).
- Route server Next.js (`src/app/api/`): cron (`api/cron/*`), webhook Cloudbeds/Moobi, chat, CCTV, finance.
- Migrasi DB: `supabase/migrations/` (format tanggal `2026MMDD…`), DB **Utama**.

## Deploy
- Push/merge ke `main` → **Vercel** deploy web (region `sin1`).
- Perubahan `supabase/functions/villa-api/` di `main` → workflow `deploy-villa-api.yml` deploy Edge Function.
- Migrasi SQL **tidak otomatis** — diterapkan manual (biasanya lewat Supabase MCP/SQL Editor).
- CI (`ci.yml`): typecheck + vitest + build di setiap PR.

## Cron
- Vercel Cron: 13 jadwal di `vercel.json` (dividen, laporan investor, sinkron harga Cloudbeds, AI pricing, CCTV, dll).
- pg_cron DB Utama: `villa-*` (sinkron reservasi Cloudbeds PL/EL tiap 10 menit, auto-checkout, info malam, expire booking, cleaning call, push ke Cloudbeds, dll) lewat `villa_cron_post()` → villa-api atau `net.http_get` → living.haluoleo.id.
- Rute cron tanpa jadwal: `cek-ketersediaan`, `investor-bank-reminder`, `generate-pricing-recommendations` (BELUM DIKETAHUI apakah sisa atau dipicu manual).

## Aturan owner yang wajib
- **Semua yang menyentuh uang menunggu "ya" owner** (harga, `villa_rates`, `units.tarif_harian`, push harga ke Cloudbeds/OTA, dividen, rumus `docs/revenue-engine/PHASE0-BASELINE.md` §2, pembayaran, skema DB, `ai_autopush_enabled`). Sumber: `CLAUDE.md`.
- Hal lain (UI, bug, log, dokumen) boleh di-merge Claude sendiri lalu dilaporkan.
- Perilaku `villa-api` hanya ditulis sebagai fakta setelah dibaca dari versi live (Supabase `get_edge_function`).

## Titik rawan (dari riwayat)
- Sinkron Cloudbeds bisa melewati batas waktu (2026-12-04: macet 60 dtk → `maxDuration` 300). Ada alarm `src/lib/sinkronPlSehat.ts` (>30 menit tanpa sukses → WA).
- Kunci API Cloudbeds EL bisa kedaluwarsa/ditolak (401) → sinkron EL berhenti. Lihat [MASALAH-TERBUKA](../MASALAH-TERBUKA.md).
- AI pricing pernah menaikkan harga berlipat (bug loop, 2026-09-11) — alasan aturan "uang perlu owner".
- WhatsApp villa bergantung pada MK Connect (`/api/wa/send`): MK Connect mati = WA villa ikut mati.

## Dokumen lengkap di repo
`docs/project-memory/` (CURRENT_STATE.md = log perubahan terbaru paling atas, DATABASE.md, INTEGRATIONS.md, DEPLOYMENT.md), `docs/revenue-engine/` (mesin harga).
