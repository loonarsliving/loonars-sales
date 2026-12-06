# Inventaris otomatis — Istri

> Dibuat otomatis oleh Security Agent dari kode repo pada 2026-12-06 (commit `a5596ba 2026-08-05 Consolidate the wife's daily WhatsApp reminders into one 10am digest`). **Jangan diedit manual** — perubahan akan tertimpa. Penjelasan manusia ada di `knowledge/sistem/`.

| | |
|---|---|
| Branch produksi | `claude/reminder-finance-app-yveciz` |
| Domain | _(tidak ada)_ |
| Paket | `istri-app` · 6 dependensi produksi |
| Versi kunci | `next@16.2.12`, `react@19.2.4`, `@supabase/supabase-js@^2.111.0`, `@supabase/ssr@^0.12.4` |
| Script npm | `dev`, `build`, `start`, `lint` |
| File tes | 0 |
| Migrasi SQL | 6 (terakhir: `0006_wife_daily_digest_at_10am.sql`) |
| Edge Function di repo | _(tidak ada)_ |

## Halaman (8)

- **/** (1): `/`
- **/accounts** (1): `/accounts`
- **/debts** (1): `/debts`
- **/login** (1): `/login`
- **/reminders** (2): `/reminders`, `/reminders/[id]/edit`
- **/transactions** (1): `/transactions`
- **/wawasan** (1): `/wawasan`

## API route (0)


## Cron & jadwal

**Vercel Cron** (vercel.json): _(tidak ada)_

**GitHub Actions terjadwal**: _(tidak ada)_

**pg_cron** (dari file migrasi, status live tidak terbaca karena akses DB agent belum aktif): `istri-wa-daily-tip`, `istri-wa-reminders`, `istri-wife-daily-digest`

## Environment variable yang dibaca kode (2) — nama saja, tanpa nilai

`NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SUPABASE_URL`

## Layanan luar yang dihubungi (0)

_(tidak ada)_

## Workflow CI/CD (0)

_(tidak ada)_

## Dokumen di repo (3)

- `AGENTS.md` (6 baris)
- `CLAUDE.md` (2 baris)
- `README.md` (59 baris)
