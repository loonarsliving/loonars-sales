# MKH Property — Sistem Keuangan (repo `mkh-properti`)

_Diverifikasi 2026-12-06 · commit `1ef7a73` · inventaris: [../generated/mkh-properti.md](../generated/mkh-properti.md)_

## Untuk apa
Keuangan PT Loonars Mahakarya: jurnal, pengajuan biaya & verifikasi (bahan,
tukang, gaji, bonus, komisi, reimbursement), aset, utang bank, saldo cabang,
laporan keuangan & laporan holding (SAK EMKM), **AI CFO** (briefing, peringatan,
tutup buku), dan **Loonars 2** (pengajuan & nota utang toko lewat WhatsApp).

## Teknologi & letak kode
- Next.js 15 + TypeScript + Tailwind di `src/` (versi HTML statis lama diarsip di `docs/legacy-html/`, tidak disajikan).
- Bicara langsung ke Supabase (PostgREST + Auth) DB **MKH** (`gluoioiimapyhchdasfl`); kunci di `src/lib/config.ts` (kunci publishable, bukan rahasia).
- Edge Function: `sync-inbound` (terima data dari MK Connect), `admin-create-user`, `mkhp-admin-create-user`.
- Migrasi `supabase/migrations/` bernomor (±80).

## Deploy
Vercel dari `main` (`vercel.json` wajib berisi `framework: nextjs` — tanpa itu
seluruh URL 404, pernah terjadi 2026-08-22). Migrasi & Edge Function **manual**.
Belum ada CI selain `ci.yml` dasar; wajib `npm run build`, `lint`, `typecheck` sebelum push.

## Cron (DB MKH)
`cfo-briefing-harian/mingguan`, `cfo-cek-peringatan` (6 jam), `cfo-tindakan-sinkron` (2 jam),
`cfo-tutup-buku`, `loonars2-outbox` (tiap menit), `loonars2-pengingat` (15 menit), `sync-*` (tiap menit).

## Aturan wajib
- Pesan ke staf tidak membawa nama owner ("Pak Avi") atau "persetujuan owner"; sistem bersuara sebagai CFO. Sumber: `CLAUDE.md`, `docs/project-memory/AI_AND_AGENTS.md`.
- Hanya proyek Loonars 1 & Loonars 2 yang aktif (migrasi 0060).

## Titik rawan
- **Kunci service_role lama pernah bocor dan belum dirotasi** — lihat [MASALAH-TERBUKA](../MASALAH-TERBUKA.md).
- Project DB ini pernah offline (2026-11-19); ada skema darurat `mkhp` di DB Utama.
- Banyak sistem lain menulis ke sini (Sales Siteplan, MK Connect, villa-api, AI Advisor) — perubahan skema harus dicek ke semuanya.

## Dokumen lengkap
`docs/project-memory/` (CURRENT_STATE.md, DATABASE.md, INTEGRATIONS.md, AI_AND_AGENTS.md).
