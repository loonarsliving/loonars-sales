# Inventaris otomatis — Mkhsistem

> Dibuat otomatis oleh Security Agent dari kode repo pada 2026-12-06 (commit `7c68d52 2026-12-06 Merge pull request #243 from loonarsliving/claude/seleksi-nota-utang-toko-lpa7kh`). **Jangan diedit manual** — perubahan akan tertimpa. Penjelasan manusia ada di `knowledge/sistem/`.

| | |
|---|---|
| Branch produksi | `claude/mk-connect-app-o9zw2p` |
| Domain | `mkh.haluoleo.id` |
| Paket | `mk-connect` · 56 dependensi produksi |
| Versi kunci | `next@15.5.28`, `react@^19.2.7`, `@supabase/supabase-js@^2.110.2`, `@supabase/ssr@^0.12.0`, `zod@^4.6.7`, `@capacitor/core@^8.4.1`, `@google/genai@^2.11.0` |
| Script npm | `dev`, `build`, `start`, `lint`, `lint:fix`, `typecheck`, `format`, `format:check`, `supabase:types`, `seed:users`, `render-worker`, `veo-worker`, `workers`, `test`, `test:watch`, `test:coverage`, `test:integration`, `test:e2e`, `test:e2e:ui`, `backup:db` |
| File tes | 94 |
| Migrasi SQL | 359 (terakhir: `0350_nama_pt_loonars_mahakarya.sql`) |
| Edge Function di repo | `sync-inbound` |

## Halaman (108)

- **/** (1): `/`
- **/ai** (1): `/ai`
- **/announcements** (3): `/announcements`, `/announcements/[id]`, `/announcements/new`
- **/approval** (1): `/approval`
- **/asisten** (1): `/asisten`
- **/attendance** (3): `/attendance`, `/attendance/history`, `/attendance/settings`
- **/branches** (1): `/branches`
- **/chat** (1): `/chat`
- **/construction-finance** (1): `/construction-finance`
- **/crm** (14): `/crm`, `/crm/[id]`, `/crm/analytics`, `/crm/branches`, `/crm/branches/[id]`, `/crm/customers`, `/crm/dashboard`, `/crm/finance`, `/crm/knowledge-base`, `/crm/new`, `/crm/projects`, `/crm/sales/[id]`, `/crm/targets`, `/crm/warnings`
- **/dashboard** (1): `/dashboard`
- **/divisions** (1): `/divisions`
- **/el-promo** (1): `/el-promo`
- **/employees** (3): `/employees`, `/employees/[id]`, `/employees/new`
- **/forgot-password** (1): `/forgot-password`
- **/friday** (2): `/friday`, `/friday/holding`
- **/hr** (4): `/hr`, `/hr/discipline`, `/hr/finance-sync`, `/hr/salary`
- **/kontenai** (14): `/kontenai`, `/kontenai/ai-director`, `/kontenai/ai-optimization`, `/kontenai/ai-report`, `/kontenai/analytics`, `/kontenai/asset-library`, `/kontenai/asset-selector`, `/kontenai/content-calendar`, `/kontenai/gemini-vision`, `/kontenai/learning-engine`, `/kontenai/production-pipeline`, `/kontenai/publishing-engine`, `/kontenai/render-engine`, `/kontenai/storyboard-engine`
- **/kos-occupancy** (1): `/kos-occupancy`
- **/login** (1): `/login`
- **/loonars-beauty** (4): `/loonars-beauty`, `/loonars-beauty/evaluation`, `/loonars-beauty/orders`, `/loonars-beauty/performance`
- **/markom** (9): `/markom`, `/markom/ads`, `/markom/assign`, `/markom/content-audit`, `/markom/content-planner`, `/markom/content-studio`, `/markom/photos`, `/markom/promo-broadcast`, `/markom/ranking`
- **/memo** (3): `/memo`, `/memo/[id]`, `/memo/new`
- **/messaging** (1): `/messaging`
- **/monitoring** (1): `/monitoring`
- **/notifications** (1): `/notifications`
- **/occupancy-ads** (2): `/occupancy-ads`, `/occupancy-ads/assets`
- **/positions** (1): `/positions`
- **/privacy-policy** (1): `/privacy-policy`
- **/profile** (1): `/profile`
- **/refund** (2): `/refund`, `/refund/chat`
- **/register** (1): `/register`
- **/registrations** (1): `/registrations`
- **/reset-password** (1): `/reset-password`
- **/search** (1): `/search`
- **/settings** (1): `/settings`
- **/share** (1): `/share/siteplan/[kode]`
- **/siteplan** (3): `/siteplan`, `/siteplan/admin`, `/siteplan/kwitansi/[purchaseId]`
- **/sop** (14): `/sop`, `/sop/asisten`, `/sop/jadwal`, `/sop/kelola`, `/sop/kelola/[id]`, `/sop/kelola/ai`, `/sop/kelola/baru`, `/sop/knowledge`, `/sop/knowledge/[id]`, `/sop/laporan`, `/sop/laporan-kamar`, `/sop/operasional`, `/sop/otak`, `/sop/tukang`
- **/terms-of-service** (1): `/terms-of-service`
- **/villa-payroll** (1): `/villa-payroll`
- **/villa-referral** (1): `/villa-referral`

## API route (50)

- **/api/admin** (2): `/api/admin/send-wa-message`, `/api/admin/upload-bukti-transfer`
- **/api/advisor** (2): `/api/advisor/harga`, `/api/advisor/hospitality`
- **/api/ai** (9): `/api/ai/branch-balance-advisory`, `/api/ai/construction-progress-assessment`, `/api/ai/lead-manual-handoff`, `/api/ai/lead-pending-question-timeout`, `/api/ai/process-job`, `/api/ai/voice-assistant`, `/api/ai/voice-bridge`, `/api/ai/voice-bridge/daily-digest`, `/api/ai/whatsapp-relay`
- **/api/automation** (1): `/api/automation/construction-tukang-tip`
- **/api/brain** (4): `/api/brain/monthly`, `/api/brain/report/[month]`, `/api/brain/research`, `/api/brain/weekly`
- **/api/crm** (1): `/api/crm/dispatch-promo-sends`
- **/api/debug** (4): `/api/debug/instagram-config`, `/api/debug/meta-ads-config`, `/api/debug/whatsapp-config`, `/api/debug/zernio-connect`
- **/api/health** (1): `/api/health`
- **/api/hospitality** (3): `/api/hospitality/reports/dispatch`, `/api/hospitality/retention`, `/api/hospitality/room-reports/photos`
- **/api/integrations** (1): `/api/integrations/whatsapp/webhook`
- **/api/loonars2** (1): `/api/loonars2/outbox`
- **/api/markom** (2): `/api/markom/check-ads-balance`, `/api/markom/refresh-ad-campaign-spend`
- **/api/mkh-property** (1): `/api/mkh-property/ai-cfo/narasi`
- **/api/push** (1): `/api/push/send`
- **/api/salary** (1): `/api/salary/payslip/[id]`
- **/api/social** (2): `/api/social/capture-snapshots`, `/api/social/publish-content`
- **/api/villa-payroll** (1): `/api/villa-payroll/dispatch`
- **/api/villa** (10): `/api/villa/ai/bank-statement`, `/api/villa/ai/cctv-vision`, `/api/villa/ai/chat-learn`, `/api/villa/ai/chat-reply`, `/api/villa/ai/competitor-pricing`, `/api/villa/ai/market-demand`, `/api/villa/ai/pricing-insight`, `/api/villa/ai/translate`, `/api/villa/deploy`, `/api/villa/secrets`
- **/api/wa-media** (1): `/api/wa-media/[token]/[name]`
- **/api/wa** (1): `/api/wa/send`
- **/api/chat-manifest.webmanifest** (1): `/api/chat-manifest.webmanifest`

## Cron & jadwal

**Vercel Cron** (vercel.json): _(tidak ada)_

**GitHub Actions terjadwal**: 
- `backup.yml` (Database Backup): `0 18 * * *`

**pg_cron** (dari file migrasi, status live tidak terbaca karena akses DB agent belum aktif): `ad-campaign-spend-auto-refresh`, `ad-lead-pending-question-timeout-sweep`, `ai-birthday-wishes-daily`, `ai-branch-balance-advisory-daily`, `ai-cashflow-intelligence-weekly-refresh`, `ai-daily-motivation`, `ai-daily-report`, `ai-investor-intelligence-weekly-refresh`, `ai-job-dispatch-pending`, `ai-knowledge-bank-weekly-refresh`, `ai-occupancy-intelligence-weekly-refresh`, `ai-sales-target-reminder-weekly`, `attendance-checkin-reminder-daily`, `attendance-forgot-checkout-daily`, `automation-collect-dispatch-results`, `automation-health-hourly`, `brain-monthly`, `brain-research`, `brain-weekly`, `cfo-kirim-snapshot-mkh`, `competitor-discovery-dispatch`, `connect-markom-sales-sync`, `connect-wa-lead-reply-alerts`, `construction-progress-assessment-dispatch`, `construction-progress-report`, `construction-target-reminder-daily`, `construction-tukang-teaching-daily`, `construction-weekly-report`, `coo-introduction-once`, `crm-ad-lead-monitoring-15min`, `crm-branch-target-reminder-3days`, `crm-follow-up-reminders-daily`, `crm-promo-cadence-dispatch`, `crm-promo-sends-worker`, `crm-prospect-analysis-3days`, `crm-sales-closing-tips-2x-weekly`, `crm-sales-coaching-3days`, `crm-sales-coaching-weekly`, `crm-sales-conduct-monitoring-hourly`, `crm-sales-teaching-weekly`, `crm-sp1-evaluation-monthly`, `crm-villa-cariu-followup-afternoon`, `crm-villa-cariu-followup-morning`, `employee-sales-deadline`, `finance-cashflow-teaching-daily`, `friday-executive-briefing-daily`, `friday-holding-briefing-daily`, `hosp-amenities-pagi`, `hosp-amenities-sore`, `hosp-room-kapten`, `hosp-room-tick`, `hosp-roster-off-reminder`, `hosp-roster-weekly`, `hospitality-evidence-retention`, `hospitality-report-dispatch`, `hospitality-sync-room-tasks`, `kontenai-automation-dispatch`, `kontenai-vision-dispatch-pending`, `leasehold-competitor-comparison-dispatch`, `loonars-beauty-competitor-comparison-dispatch`, `loonars-beauty-content-ideas-dispatch`, `loonars-beauty-weekly-content-audit-dispatch`, `loonars-beauty-weekly-evaluation-dispatch`, `loonars-coffee-weekly-report`, `mark-absentees-alpha-daily`, `markom-ai-ads-dispatch-weekly`, `markom-ai-checklist-3days`, `markom-ai-checklist-never-empty`, `markom-checklist-reminder-afternoon`, `markom-content-performance-broadcast-monday`, `markom-content-performance-broadcast-thursday`, `markom-content-publish-worker`, `markom-hashtag-bank-dispatch-weekly`, `markom-kepala-cabang-pending-reminder-3days`, `markom-reconcile-zernio-publish-status`, `markom-weekly-reminder`, `meta-ads-balance-check`, `mp-occupancy-teaching-biweekly`, `prune-login-attempts-daily`, `remind-stale-pending-transfers`, `remind-stale-pengajuan-verification`, `salary-drafts-auto-approve`, `salary-monthly-drafts`, `salary-transfer-summary-auto-send`, `social-daily-snapshot-capture`, `social-monthly-content-report`, `social-weekly-evaluation-dispatch`, `sync-collect-responses`, `sync-dispatch-pending`, `villa-attendance-watch`, `villa-payroll-dispatch`, `voice-bridge-daily-digest`, `wa-pending-media-relay-cleanup`, `whatsapp-webhook-health-hourly`

## Environment variable yang dibaca kode (64) — nama saja, tanpa nilai

`ADVISOR_BRIDGE_SECRET`, `ADVISOR_SERVICE_URL`, `AI_CIRCUIT_FAILURE_THRESHOLD`, `AI_CIRCUIT_OPEN_COOLDOWN_MS`, `AI_HEALTHCHECK_CACHE_MS`, `AI_PROVIDER`, `AI_SAFETY_THRESHOLD`, `CI`, `CRON_SECRET`, `FILEMANAGER_BASE_URL`, `FILEMANAGER_SHARED_SECRET`, `FREESOUND_API_KEY`, `GEMINI_API_KEY`, `GEMINI_BATCH_MODEL`, `GEMINI_FALLBACK_MODEL`, `GEMINI_MAX_OUTPUT_TOKENS`, `GEMINI_MODEL`, `GEMINI_REASONING_MODEL`, `GEMINI_REASONING_TIMEOUT_MS`, `GEMINI_RETRY_BASE_DELAY_MS`, `GEMINI_RETRY_MAX_ATTEMPTS`, `GEMINI_SOP_MODEL`, `GEMINI_TEMPERATURE`, `GEMINI_TIMEOUT_MS`, `GEMINI_TRANSFER_PROOF_MODEL`, `GEMINI_TTS_MODEL`, `GEMINI_TTS_VOICE`, `GEMINI_VILLA_CHAT_MODEL`, `GOOGLE_DRIVE_ROOT_FOLDER_ID`, `GOOGLE_SERVICE_ACCOUNT_JSON`, `META_ACCESS_TOKEN`, `META_ADS_DAILY_BUDGET_CAP_IDR`, `META_AD_ACCOUNT_ID`, `META_API_VERSION`, `META_BUSINESS_ID`, `META_IG_USER_ID`, `META_PAGE_ID`, `META_WHATSAPP_PHONE_NUMBER`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_RUNTIME`, `NODE_ENV`, `SUPABASE_ACCESS_TOKEN`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`, `TIKTOK_ACCESS_TOKEN`, `TIKTOK_ADVERTISER_ID`, `TIKTOK_API_VERSION`, `TIKTOK_CLIENT_KEY`, `TIKTOK_CLIENT_SECRET`, `VEO_API_KEY`, `VEO_MODEL`, `VERCEL`, `VERCEL_ENV`, `VERCEL_URL`, `VILLA_BRIDGE_SECRET`, `VILLA_DEPLOY_SECRET`, `VOICE_BRIDGE_ALLOWED_ORIGIN`, `WHACENTER_DEVICE_ID`, `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_BUSINESS_ACCOUNT_ID`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_VERIFY_TOKEN`

## Layanan luar yang dihubungi (19)

`api.whatsapp.com`, `app.whacenter.com`, `assets.mock.kontenai.local`, `business-api.tiktok.com`, `business.facebook.com`, `drive.google.com`, `filemanager.haluoleo.id`, `finance.haluoleo.id`, `freesound.org`, `graph.facebook.com`, `living.haluoleo.id`, `loonars.id`, `mkh.haluoleo.id`, `renders.mock.kontenai.local`, `svcmybsziaelwwdrnzcv.supabase.co`, `www.google.com`, `www.googleapis.com`, `www.instagram.com`, `www.loonars.id`

## Workflow CI/CD (6)

`android-build.yml`, `artifact-cleanup.yml`, `backup.yml`, `ci.yml`, `codeql.yml`, `wa-bridge-test.yml`

## Dokumen di repo (22)

- `CLAUDE.md` (108 baris)
- `docs/AUTOMATION.md` (450 baris)
- `docs/BACKUP.md` (208 baris)
- `docs/CONNECT_MARKOM_SALES_JOGJA.md` (365 baris)
- `docs/HOSPITALITY_CONNECT.md` (203 baris)
- `docs/LAPORAN_KAMAR_WA_PROPOSAL.md` (209 baris)
- `docs/project-memory/AI_AND_AGENTS.md` (216 baris)
- `docs/project-memory/ARCHITECTURE.md` (222 baris)
- `docs/project-memory/CHANGELOG.md` (1138 baris)
- `docs/project-memory/CURRENT_STATE.md` (1589 baris)
- `docs/project-memory/DATABASE.md` (207 baris)
- `docs/project-memory/DEPLOYMENT.md` (209 baris)
- `docs/project-memory/DEVELOPMENT_WORKFLOW.md` (137 baris)
- `docs/project-memory/ENVIRONMENT.md` (142 baris)
- `docs/project-memory/FEATURES.md` (211 baris)
- `docs/project-memory/GIT_WORKFLOW.md` (96 baris)
- `docs/project-memory/INTEGRATIONS.md` (205 baris)
- `docs/project-memory/MOBILE_BUILD.md` (149 baris)
- `docs/project-memory/PROJECT_CONTEXT.md` (96 baris)
- `docs/project-memory/ROADMAP.md` (79 baris)
- `docs/SOP_AI_OPERATIONS_PROPOSAL.md` (281 baris)
- `README.md` (228 baris)
