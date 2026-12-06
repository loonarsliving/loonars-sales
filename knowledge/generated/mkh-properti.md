# Inventaris otomatis — mkh-properti

> Dibuat otomatis oleh Security Agent dari kode repo pada 2026-12-06 (commit `1ef7a73 2026-12-06 Merge pull request #84 from loonarsliving/claude/seleksi-nota-utang-toko-lpa7kh`). **Jangan diedit manual** — perubahan akan tertimpa. Penjelasan manusia ada di `knowledge/sistem/`.

| | |
|---|---|
| Branch produksi | `main` |
| Domain | `finance.haluoleo.id` |
| Paket | `mkh-properti` · 5 dependensi produksi |
| Versi kunci | `next@^15.5.4`, `react@^19.1.0` |
| Script npm | `dev`, `build`, `start`, `lint`, `typecheck`, `test` |
| File tes | 11 |
| Migrasi SQL | 84 (terakhir: `0081_fin_entitas_nama_lama_dihapus.sql`) |
| Edge Function di repo | `admin-create-user`, `mkhp-admin-create-user`, `sync-inbound` |

## Halaman (46)

- **/** (1): `/`
- **/admin-proyek** (1): `/admin-proyek`
- **/aset** (1): `/aset`
- **/beban-villa** (1): `/beban-villa`
- **/cfo** (17): `/cfo`, `/cfo/anggaran`, `/cfo/arus-kas`, `/cfo/buku-besar`, `/cfo/chat`, `/cfo/holding`, `/cfo/kerja`, `/cfo/kesiapan-investasi`, `/cfo/kewajiban`, `/cfo/kualitas-data`, `/cfo/laba-rugi`, `/cfo/laporan`, `/cfo/loonars-1`, `/cfo/loonars-2`, `/cfo/peringatan`, `/cfo/sinkronisasi`, `/cfo/unit-economics`
- **/coa** (1): `/coa`
- **/gaji-tukang** (1): `/gaji-tukang`
- **/jurnal** (1): `/jurnal`
- **/kas-keluar** (1): `/kas-keluar`
- **/kas-masuk** (1): `/kas-masuk`
- **/laba-rugi** (1): `/laba-rugi`
- **/lapor-biaya-lain** (1): `/lapor-biaya-lain`
- **/lapor-biaya-lain-makassar** (1): `/lapor-biaya-lain-makassar`
- **/lapor-pengeluaran** (1): `/lapor-pengeluaran`
- **/laporan-investor** (1): `/laporan-investor`
- **/laporan-keuangan** (1): `/laporan-keuangan`
- **/laporan-keuangan-villa** (1): `/laporan-keuangan-villa`
- **/laporan-villa** (1): `/laporan-villa`
- **/login** (1): `/login`
- **/loonars2** (1): `/loonars2`
- **/neraca-saldo** (1): `/neraca-saldo`
- **/no-access** (1): `/no-access`
- **/pajak-hotel** (1): `/pajak-hotel`
- **/pendapatan-villa** (1): `/pendapatan-villa`
- **/pengeluaran** (1): `/pengeluaran`
- **/pinjam-antar-proyek** (1): `/pinjam-antar-proyek`
- **/posisi-keuangan** (1): `/posisi-keuangan`
- **/users** (1): `/users`
- **/utang-bank** (1): `/utang-bank`
- **/verifikasi** (1): `/verifikasi`

## API route (13)

- **/api/cfo** (6): `/api/cfo/advisor`, `/api/cfo/briefing`, `/api/cfo/chat`, `/api/cfo/pdf-wa`, `/api/cfo/pdf/[token]/[nama]`, `/api/cfo/tanya-wa`
- **/api/laporan-investor** (4): `/api/laporan-investor/pdf`, `/api/laporan-investor/ringkasan-wa`, `/api/laporan-investor/unduh/[token]/[nama]`, `/api/laporan-investor/wa`
- **/api/laporan-villa** (1): `/api/laporan-villa/ringkasan-wa`
- **/api/loonars2** (2): `/api/loonars2/laporan-utang/[token]/[nama]`, `/api/loonars2/wa`

## Cron & jadwal

**Vercel Cron** (vercel.json): _(tidak ada)_

**GitHub Actions terjadwal**: _(tidak ada)_

**pg_cron** (dari file migrasi, status live tidak terbaca karena akses DB agent belum aktif): `cfo-briefing-harian`, `cfo-briefing-mingguan`, `cfo-cek-peringatan`, `cfo-tindakan-sinkron`, `cfo-tutup-buku`, `loonars2-outbox`, `loonars2-pengingat`, `sync-collect-responses`, `sync-dispatch-pending`

## Environment variable yang dibaca kode (8) — nama saja, tanpa nilai

`ADVISOR_SERVICE_URL`, `MK_CONNECT_URL`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SECRET_KEYS`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`

## Layanan luar yang dihubungi (4)

`finance.haluoleo.id`, `gluoioiimapyhchdasfl.supabase.co`, `loonars-advisor.vercel.app`, `mkh.haluoleo.id`

## Workflow CI/CD (1)

`ci.yml`

## Dokumen di repo (22)

- `CLAUDE.md` (78 baris)
- `docs/ai-cfo/AUDIT-DAN-DESAIN.md` (144 baris)
- `docs/ai-cfo/INSTITUTIONAL-REPORTING-AUDIT-DAN-RENCANA.md` (315 baris)
- `docs/laporan-investor/00-AUDIT-CELAH-DAN-RENCANA.md` (79 baris)
- `docs/laporan-investor/02-SPESIFIKASI-VILLA.md` (93 baris)
- `docs/laporan-investor/03-SPESIFIKASI-MKHSISTEM.md` (115 baris)
- `docs/legacy-html/README.md` (41 baris)
- `docs/project-memory/AI_AND_AGENTS.md` (58 baris)
- `docs/project-memory/ARCHITECTURE.md` (148 baris)
- `docs/project-memory/CHANGELOG.md` (412 baris)
- `docs/project-memory/CURRENT_STATE.md` (677 baris)
- `docs/project-memory/DATABASE.md` (222 baris)
- `docs/project-memory/DEPLOYMENT.md` (146 baris)
- `docs/project-memory/DEVELOPMENT_WORKFLOW.md` (80 baris)
- `docs/project-memory/ENVIRONMENT.md` (24 baris)
- `docs/project-memory/FEATURES.md` (56 baris)
- `docs/project-memory/GIT_WORKFLOW.md` (48 baris)
- `docs/project-memory/INTEGRATIONS.md` (199 baris)
- `docs/project-memory/MOBILE_BUILD.md` (10 baris)
- `docs/project-memory/PROJECT_CONTEXT.md` (53 baris)
- `docs/project-memory/ROADMAP.md` (63 baris)
- `README.md` (89 baris)
