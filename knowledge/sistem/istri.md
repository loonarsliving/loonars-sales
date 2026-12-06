# Repo `Istri` — Catatanku & Loonars AI Advisor

_Diverifikasi 2026-12-06 · default branch commit `a5596ba` · inventaris (default branch saja): [../generated/Istri.md](../generated/Istri.md)_

Repo ini **publik** dan berisi **dua produk berbeda di branch berbeda**:

## 1. Catatanku (branch default `claude/reminder-finance-app-yveciz`)
PWA pribadi: rekening & saldo, transaksi, utang/piutang, pengingat, `/wawasan`.
Next.js 16, Supabase DB Utama, tabel `istri_*` dengan RLS `owner_id = auth.uid()`.
WhatsApp lewat WhaCenter dijadwalkan pg_cron: `istri-wa-reminders` (10 menit),
`istri-wa-daily-tip`, `istri-wife-daily-digest` (10.00, migrasi 0006).
**Per 2026-12-06 ketiga cron itu NONAKTIF** di DB — lihat [MASALAH-TERBUKA](../MASALAH-TERBUKA.md).

## 2. Loonars AI Advisor (branch `claude/magical-gauss-9cxepw` / `claude/modest-dirac-xz1xaa`)
"Otak" AI CFO untuk MKH Property, strategi harga villa, riset lokasi (commit
2026-11-14 "feat(advisor) … D-2026-011"). Berjalan di Vercel (domain BELUM
DIKETAHUI), memanggil RPC `advisor_*`/`cfo_*` di DB MKH dengan kunci anon legacy.
**Keputusan owner 2026-11-27: dibiarkan** — jangan tawarkan migrasi kecuali owner minta
(sumber: `mkh-properti/docs/project-memory/CURRENT_STATE.md` 2026-11-27).

Security Agent hanya memeriksa branch default repo ini.
