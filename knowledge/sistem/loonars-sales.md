# Repo `loonars-sales` — Sales Siteplan (lama) + Security Agent

## Sales Siteplan (`index.html`, `cek-unit.html`)
Aplikasi HTML statis "Loonars Living — Sales": siteplan unit, closing, komisi.
Masih tayang di Vercel (`/sso` → `index.html`, `/cek-unit`).
- Memakai DB **MKH** (dari kode `index.html`): `aset`, `loonars_users`, `loonars_siteplan`, `loonars_fee`, `mkh_projects`. Aplikasi ini **tidak** lagi menulis `jurnal`: komentar `index.html` baris ±470 menyatakan jurnal cash-in dibuat oleh MKH Property (migrasi MKH 0011) setelah closing diverifikasi — catatan lama di `mkh-properti/docs/project-memory/PROJECT_CONTEXT.md` sudah usang. Migrasi MKH 0009–0016 mengatur alur komisi/closing.
- Membaca DB **Utama**: `employees`.
- Masuk lewat SSO MK Connect (`Mkhsistem/app/api/sso/loonars-sales`).
- Perubahan terakhir 2026-08-04 (fee jadi read-only, persetujuan pindah ke CFO).

## Security Agent (`agent/`, `knowledge/`)
Lihat `agent/RULES.md` dan [../README.md](../README.md). Kode agent tidak ikut
dideploy ke Vercel (`.vercelignore`).
