# Inventaris otomatis — loonars

> Dibuat otomatis oleh Security Agent dari kode repo pada 2026-12-06 (commit `fb042ab 2026-12-05 Link live TikTok langsung ke form booking & bayar EL (#65)`). **Jangan diedit manual** — perubahan akan tertimpa. Penjelasan manusia ada di `knowledge/sistem/`.

| | |
|---|---|
| Branch produksi | `main` |
| Domain | `www.loonars.id`, `loonars.id` |
| Paket | `loonars` · 6 dependensi produksi |
| Versi kunci | `next@16.2.10`, `react@19.2.4`, `@supabase/supabase-js@^2.110.7`, `jspdf@^3.0.4` |
| Script npm | `dev`, `build`, `start`, `lint`, `test` |
| File tes | 3 |
| Migrasi SQL | 2 (terakhir: `20261009072235_property_intel_updated_at.sql`) |
| Edge Function di repo | `property-intel` |

## Halaman (11)

- **/** (1): `/`
- **/bbq** (1): `/bbq`
- **/beauty** (1): `/beauty`
- **/berita** (1): `/berita`
- **/excellent-living** (1): `/excellent-living`
- **/hitung** (1): `/hitung`
- **/invoice** (1): `/invoice`
- **/kontak** (1): `/kontak`
- **/late** (1): `/late`
- **/pesan** (1): `/pesan/[kode]`
- **/private-living** (1): `/private-living`

## API route (3)

- **/api/live** (3): `/api/live/[kode]`, `/api/live/[kode]/lokasi`, `/api/live/[kode]/wa`

## Cron & jadwal

**Vercel Cron** (vercel.json): _(tidak ada)_

**GitHub Actions terjadwal**: _(tidak ada)_

**pg_cron** (dari file migrasi, status live tidak terbaca karena akses DB agent belum aktif): _(tidak ada)_

## Environment variable yang dibaca kode (5) — nama saja, tanpa nilai

`ANTHROPIC_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`, `VERCEL_ENV`, `VILLA_SESSION_SECRET`

## Layanan luar yang dihubungi (11)

`drive.google.com`, `gluoioiimapyhchdasfl.supabase.co`, `instagram.com`, `jogja.tribunnews.com`, `maps.google.com`, `shopee.co.id`, `svcmybsziaelwwdrnzcv.supabase.co`, `tokopedia.com`, `wa.me`, `www.cakrawala.co`, `www.loonars.id`

## Workflow CI/CD (1)

`ci.yml`

## Dokumen di repo (2)

- `CLAUDE.md` (10 baris)
- `docs/SEO.md` (59 baris)
