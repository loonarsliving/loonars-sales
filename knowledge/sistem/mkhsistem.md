# MK Connect — repo `Mkhsistem`

_Diverifikasi 2026-12-06 · commit `7c68d52` · inventaris: [../generated/Mkhsistem.md](../generated/Mkhsistem.md)_

## Untuk apa
Sistem internal PT Loonars Mahakarya: absensi (GPS + selfie), HR, cuti, gaji,
memo/pengumuman, CRM & sales, marketing/iklan, produksi konten AI, hospitality
(laporan kamar, roster FO, amenities), WhatsApp gateway untuk semua sistem,
dan **FRIDAY** (lapisan AI eksekutif + Holding untuk banyak bisnis).

## Teknologi & letak kode
- Next.js di `app/` → `repositories/*` (baca) atau `features/*/actions` (Server Action + validasi Zod) → Supabase (RLS).
- RBAC berbasis data (tabel `roles`/`permissions`/`role_permissions`): dicek di kode (`requirePermission()`, `lib/rbac/session.ts`) **dan** di RLS — fitur baru wajib dua-duanya.
- App Android lewat Capacitor (`android/`, `capacitor.config.ts`).
- Worker berat (render video/konten) di **Railway** (`railway.json`, `Dockerfile.render-worker`).
- Migrasi: `supabase/migrations/` bernomor urut (±350). **Jangan edit migrasi lama** — selalu tambah nomor baru.

## Deploy
- **Branch produksi = `claude/mk-connect-app-o9zw2p`** (default branch GitHub), bukan `main`.
- Vercel (region `sin1`) untuk web; Railway untuk worker. Health check: `https://mkh.haluoleo.id/api/health` (cek DB lewat RPC `health_check`).
- Workflow: `ci.yml`, `codeql.yml`, `android-build.yml`, `backup.yml` (backup DB terjadwal), `artifact-cleanup.yml`, `wa-bridge-test.yml`.
- Checklist rilis: `docs/project-memory/DEPLOYMENT.md` → "PRODUCTION DEPLOYMENT CHECKLIST".

## Cron
Mayoritas pg_cron di DB Utama milik MK Connect (CRM, markom, AI, hospitality,
gaji, absensi, sync). Yang memanggil HTTP lewat `public.automation_post(path)` →
`automation_config.app_base_url` (+ header `x-cron-secret` bila diisi).
**Perhatian:** endpoint yang dijaga `CRON_SECRET` **terbuka (fail-open)** bila
secret kosong — `lib/security/cron-auth.ts`.

## Aturan wajib
- Awalan tabel `mkc_` untuk tabel baru (DB dipakai bersama).
- FRIDAY: angka dihitung di kode (`lib/ai/friday/signals.ts`), bukan oleh model; aksi hanya dari katalog tetap (`lib/ai/friday/action-catalog.ts`); unit bisnis yang tak terjangkau selalu `data_tidak_tersedia`.
- Tidak ada transaksi tunai — hanya QRIS sistem (migrasi 0330).

## Ketergantungan sistem lain padanya
Villa (WA lewat `/api/wa/send`, laporan kamar), MKH Property (`sync-inbound`),
Sales Siteplan (`/api/sso/loonars-sales`). **Jika MK Connect mati, WhatsApp di
seluruh grup ikut mati.**

## Dokumen lengkap
`docs/project-memory/` (CURRENT_STATE.md terbaru paling atas, AI_AND_AGENTS.md, INTEGRATIONS.md, MOBILE_BUILD.md, ENVIRONMENT.md).
