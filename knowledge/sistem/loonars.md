# Website Loonars — repo `loonars`

_Diverifikasi 2026-12-06 · commit `fb042ab` · inventaris: [../generated/loonars.md](../generated/loonars.md)_

## Untuk apa
Website publik www.loonars.id: halaman properti (Private Living, Excellent
Living, Beauty, BBQ, berita), kalkulator (`/hitung`), pemesanan kamar
(`/pesan/[kode]`) & invoice, live TikTok → form booking (`/api/live/*`).

## Teknologi
Next.js 16 (`app/`), tanpa folder `src`. Bicara ke DB Utama/villa-api untuk
booking; ke DB MKH untuk gambar properti (`lib/supabase.ts`, kunci publishable).
Edge Function di repo: `property-intel`. Env: `ANTHROPIC_API_KEY`,
`SUPABASE_SERVICE_ROLE_KEY`, `VILLA_SESSION_SECRET` (server-side).

## Deploy
Vercel dari `main`. `ci.yml` di PR.

## Aturan wajib
- **Tidak ada sarapan gratis** di mana pun (form, konfirmasi, invoice, WA, marketing). Sumber: `CLAUDE.md` (owner, 2026-10-09).
- Harga yang tampil = harga dari mesin villa → perubahan harga termasuk "uang" (perlu owner).

## Catatan
Dokumentasi di repo ini tipis (`docs/SEO.md` saja). Logika booking ada di villa-api (lihat [villa.md](villa.md)).
