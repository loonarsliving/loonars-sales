# Inventaris otomatis — villa

> Dibuat otomatis oleh Security Agent dari kode repo pada 2026-12-06 (commit `ac249ab 2026-12-06 Merge pull request #426 from loonarsliving/claude/seleksi-nota-utang-toko-lpa7kh`). **Jangan diedit manual** — perubahan akan tertimpa. Penjelasan manusia ada di `knowledge/sistem/`.

| | |
|---|---|
| Branch produksi | `main` |
| Domain | `living.haluoleo.id` |
| Paket | `loonars-villa` · 10 dependensi produksi |
| Versi kunci | `next@^15.1.0`, `react@^19.0.0`, `@supabase/supabase-js@^2.47.0`, `zod@^3.25.76`, `jspdf@^3.0.4` |
| Script npm | `dev`, `build`, `start`, `lint`, `test` |
| File tes | 61 |
| Migrasi SQL | 62 (terakhir: `20261205000001_live_tiktok_el.sql`) |
| Edge Function di repo | `villa-api` |

## Halaman (77)

- **/** (1): `/`
- **/admin** (23): `/admin`, `/admin/ai-pengetahuan`, `/admin/amenities`, `/admin/bukti-transfer`, `/admin/cctv`, `/admin/cloudbeds`, `/admin/excellent-living/cloudbeds`, `/admin/excellent-living/harga`, `/admin/excellent-living/investor`, `/admin/excellent-living/kamar`, `/admin/guests`, `/admin/investors`, `/admin/occupancy-forecast`, `/admin/pricing-calendar`, `/admin/pricing-competitor`, `/admin/pricing-recommendations`, `/admin/promos`, `/admin/properti`, `/admin/properti/[kode]`, `/admin/revenue`, `/admin/staff`, `/admin/users`, `/admin/wa-log`
- **/chat** (1): `/chat`
- **/excellent** (4): `/excellent/front-desk`, `/excellent/front-desk/booking`, `/excellent/front-desk/housekeeping`, `/excellent/investor`
- **/finance** (14): `/finance`, `/finance/checklist-dana`, `/finance/excellent-living`, `/finance/laba-rugi`, `/finance/live-tiktok`, `/finance/pendapatan`, `/finance/pengajuan-biaya`, `/finance/property-config`, `/finance/referral`, `/finance/rencana-kas`, `/finance/scenario`, `/finance/settlement-config`, `/finance/transaksi`, `/finance/tutup-buku`
- **/front-desk** (9): `/front-desk`, `/front-desk/amenities`, `/front-desk/bbq`, `/front-desk/booking`, `/front-desk/chat`, `/front-desk/housekeeping`, `/front-desk/notifikasi`, `/front-desk/payment-gateway`, `/front-desk/siteplan`
- **/investor** (10): `/investor`, `/investor/kartu`, `/investor/kupon`, `/investor/laporan`, `/investor/menginap-gratis`, `/investor/notifikasi`, `/investor/opex`, `/investor/pendapatan`, `/investor/pertumbuhan`, `/investor/profil`
- **/kapten-fo** (4): `/kapten-fo`, `/kapten-fo/amenities`, `/kapten-fo/pengajuan`, `/kapten-fo/riwayat`
- **/late-night** (1): `/late-night`
- **/login** (1): `/login`
- **/manager** (7): `/manager`, `/manager/amenities`, `/manager/cctv`, `/manager/chat`, `/manager/kamar-el`, `/manager/pengajuan`, `/manager/riwayat`
- **/pilih-properti** (1): `/pilih-properti`
- **/properti-belum-aktif** (1): `/properti-belum-aktif`

## API route (74)

- **/api/admin** (23): `/api/admin/ai-pengetahuan`, `/api/admin/bukti-transfer`, `/api/admin/channel-manager-el`, `/api/admin/cloudbeds-el/rooms`, `/api/admin/cloudbeds-el/sync`, `/api/admin/cloudbeds/backfill`, `/api/admin/cloudbeds/health`, `/api/admin/cloudbeds/pace`, `/api/admin/cloudbeds/rooms`, `/api/admin/cloudbeds/run-ai-pricing`, `/api/admin/cloudbeds/sync-rates`, `/api/admin/cloudbeds/webhook-setup`, `/api/admin/competitor-rates`, `/api/admin/competitor-rates/research`, `/api/admin/el-harga-ai`, `/api/admin/high-season-periods`, `/api/admin/occupancy-forecast`, `/api/admin/pricing-calendar`, `/api/admin/pricing-insight`, `/api/admin/properti`, `/api/admin/properti/konfigurasi`, `/api/admin/revenue-metrics`, `/api/admin/wa`
- **/api/bukti-transfer** (2): `/api/bukti-transfer/[d]/[s]/[file]`, `/api/bukti-transfer/f/[periode]/[file]`
- **/api/cctv** (3): `/api/cctv/hls`, `/api/cctv/run-now/[cameraId]`, `/api/cctv/token`
- **/api/chat** (7): `/api/chat/conversations`, `/api/chat/conversations/[id]`, `/api/chat/conversations/[id]/draf`, `/api/chat/conversations/[id]/messages`, `/api/chat/conversations/[id]/reply`, `/api/chat/conversations/[id]/tutup`, `/api/chat/gambar/[conversationId]/[file]`
- **/api/checkin** (2): `/api/checkin/dokumen`, `/api/checkin/upload-ktp`
- **/api/cron** (20): `/api/cron/ai-belajar-chat`, `/api/cron/ai-dynamic-pricing`, `/api/cron/ai-dynamic-pricing-el`, `/api/cron/cctv-checkpoint`, `/api/cron/cctv-monthly-report`, `/api/cron/cek-ketersediaan`, `/api/cron/daily-inventory-snapshot`, `/api/cron/dividend-list`, `/api/cron/dividend-transfer-reminder`, `/api/cron/generate-pricing-recommendations`, `/api/cron/investor-bank-reminder`, `/api/cron/investor-pengumuman`, `/api/cron/investor-weekly-report`, `/api/cron/peak-competitor-research`, `/api/cron/pengumuman-tamu-el`, `/api/cron/sync-cloudbeds-el`, `/api/cron/sync-cloudbeds-rates`, `/api/cron/sync-cloudbeds-reservations`, `/api/cron/sync-laporan-villa`, `/api/cron/sync-mkh-income`
- **/api/el** (1): `/api/el/harga`
- **/api/finance** (2): `/api/finance/mutasi-bank`, `/api/finance/payout-ota`
- **/api/internal** (3): `/api/internal/cloudbeds-el/ketersediaan`, `/api/internal/cloudbeds-el/tutup-semua`, `/api/internal/cloudbeds-properti`
- **/api/kendala-kamar** (1): `/api/kendala-kamar`
- **/api/laporan-kamar** (1): `/api/laporan-kamar/checkin`
- **/api/manager** (1): `/api/manager/el-kamar`
- **/api/properti** (1): `/api/properti`
- **/api/push** (1): `/api/push/subscribe`
- **/api/wa** (3): `/api/wa/mirror`, `/api/wa/send`, `/api/wa/webhook`
- **/api/webhooks** (3): `/api/webhooks/cloudbeds`, `/api/webhooks/cloudbeds-el`, `/api/webhooks/moobi-el`

## Cron & jadwal

**Vercel Cron** (vercel.json): 
- `0 4 * * *` UTC → `/api/cron/cctv-checkpoint`
- `0 1 1 * *` UTC → `/api/cron/cctv-monthly-report`
- `0 1 25,30 * *` UTC → `/api/cron/dividend-list`
- `0 12 25,30 * *` UTC → `/api/cron/dividend-transfer-reminder`
- `15 1 1 * *` UTC → `/api/cron/sync-mkh-income`
- `40 17 * * *` UTC → `/api/cron/sync-laporan-villa`
- `0 15 * * *` UTC → `/api/cron/daily-inventory-snapshot`
- `10 17 * * *` UTC → `/api/cron/ai-dynamic-pricing`
- `25 17 * * *` UTC → `/api/cron/sync-cloudbeds-rates`
- `0 9 * * 3` UTC → `/api/cron/investor-weekly-report`
- `0 4 24 11 *` UTC → `/api/cron/investor-pengumuman`
- `0 18 */3 * *` UTC → `/api/cron/peak-competitor-research`
- `23 16 * * *` UTC → `/api/cron/ai-belajar-chat`

**GitHub Actions terjadwal**: _(tidak ada)_

**pg_cron** (dari file migrasi, status live tidak terbaca karena akses DB agent belum aktif): `villa-amenities-malam`, `villa-auto-checkout`

## Environment variable yang dibaca kode (19) — nama saja, tanpa nilai

`CLOUDBEDS2_API_KEY`, `CLOUDBEDS_API_KEY`, `CLOUDBEDS_API_KEY_LOONARS2`, `CLOUDBEDS_PROPERTY_ID`, `CLOUDBEDS_SECRET_LOONARS2`, `CLOUDBEDS_WEBHOOK_SECRET`, `CRON_SECRET`, `EZVIZ_APP_KEY`, `EZVIZ_APP_SECRET`, `MOOBI_WEBHOOK_TOKEN_EL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`, `VERCEL_PROJECT_PRODUCTION_URL`, `VILLA_BRIDGE_SECRET`, `VILLA_SESSION_SECRET`, `VILLA_VAPID_PRIVATE_KEY`, `WHACENTER_BASE_URL`, `WHACENTER_DEVICE_ID`

## Layanan luar yang dihubungi (11)

`api.cloudbeds.com`, `app.whacenter.com`, `developers.cloudbeds.com`, `isgpopen.ezvizlife.com`, `living.haluoleo.id`, `loonars.id`, `maps.google.com`, `mkh.haluoleo.id`, `svcmybsziaelwwdrnzcv.supabase.co`, `wa.me`, `www.loonars.id`

## Workflow CI/CD (2)

`ci.yml`, `deploy-villa-api.yml`

## Dokumen di repo (26)

- `CLAUDE.md` (91 baris)
- `docs/multi-properti/RENCANA.md` (107 baris)
- `docs/project-memory/AI_AND_AGENTS.md` (26 baris)
- `docs/project-memory/ARCHITECTURE.md` (86 baris)
- `docs/project-memory/CHANGELOG.md` (965 baris)
- `docs/project-memory/CURRENT_STATE.md` (3257 baris)
- `docs/project-memory/DATABASE.md` (287 baris)
- `docs/project-memory/DEPLOYMENT.md` (165 baris)
- `docs/project-memory/DEVELOPMENT_WORKFLOW.md` (40 baris)
- `docs/project-memory/ENVIRONMENT.md` (31 baris)
- `docs/project-memory/FEATURES.md` (63 baris)
- `docs/project-memory/GIT_WORKFLOW.md` (37 baris)
- `docs/project-memory/INTEGRATIONS.md` (93 baris)
- `docs/project-memory/MIGRASI_EL_MOOBI.md` (145 baris)
- `docs/project-memory/MOBILE_BUILD.md` (10 baris)
- `docs/project-memory/PROJECT_CONTEXT.md` (44 baris)
- `docs/project-memory/ROADMAP.md` (228 baris)
- `docs/revenue-engine/PHASE0-BASELINE.md` (244 baris)
- `docs/revenue-engine/PHASE1-DESIGN.md` (98 baris)
- `docs/revenue-engine/PHASE10-DESIGN.md` (45 baris)
- `docs/revenue-engine/PHASE2-DESIGN.md` (80 baris)
- `docs/revenue-engine/PHASE3-DESIGN.md` (79 baris)
- `docs/revenue-engine/PHASE4-DESIGN.md` (68 baris)
- `docs/revenue-engine/PHASE6-DESIGN.md` (73 baris)
- `docs/revenue-engine/PHASE7-DESIGN.md` (37 baris)
- `docs/revenue-engine/PHASE8-DESIGN.md` (59 baris)
