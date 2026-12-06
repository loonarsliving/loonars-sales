# Peta Sistem Loonars

_Diverifikasi 2026-12-06 dari kode di branch default tiap repo, `cron.job` di
kedua database, dan `docs/project-memory/` tiap repo. Perusahaan: PT Loonars
Mahakarya. Semua jadwal cron dalam UTC (WITA = UTC+8, WIB = UTC+7)._

## Aplikasi

| Sistem | Repo (branch produksi) | Alamat | Untuk apa | Database |
|---|---|---|---|---|
| **Villa** (Loonars Private Living + Excellent Living) | `villa` (`main`) | living.haluoleo.id | Front desk, booking, housekeeping, investor & bagi hasil, harga dinamis AI, sinkron Cloudbeds | Utama |
| **MK Connect** | `Mkhsistem` (**`claude/mk-connect-app-o9zw2p`**, bukan `main`) | mkh.haluoleo.id (+ app Android) | Absensi, HR, gaji, CRM/sales, marketing, konten AI, hospitality, WhatsApp, FRIDAY (AI eksekutif) | Utama |
| **MKH Property** (Sistem Keuangan) | `mkh-properti` (`main`) | finance.haluoleo.id | Jurnal, pengajuan biaya & verifikasi, aset, utang, laporan keuangan, AI CFO, Loonars 2 via WA | MKH |
| **Website Loonars** | `loonars` (`main`) | www.loonars.id | Website publik, pemesanan kamar tamu, live TikTok → booking | Utama (+ MKH untuk gambar properti) |
| **Catatanku** | `Istri` (`claude/reminder-finance-app-yveciz`) | BELUM DIKETAHUI | Catatan keuangan & pengingat pribadi (PWA) | Utama (tabel `istri_*`) |
| **Loonars AI Advisor** | `Istri`, branch `claude/magical-gauss-9cxepw` / `claude/modest-dirac-xz1xaa` | Vercel, domain BELUM DIKETAHUI | "Otak" AI CFO MKH Property, strategi harga | MKH (RPC `advisor_*`/`cfo_*`) |
| **Sales Siteplan** (aplikasi lama) | `loonars-sales` (`main`) | domain BELUM DIKETAHUI (Vercel, `/sso`, `/cek-unit`) | Siteplan unit untuk sales, closing & komisi | MKH + Utama |
| **Security Agent** | `loonars-sales` (folder `agent/`) | GitHub Actions | Pemeriksa keamanan/kestabilan, basis pengetahuan ini | membaca keduanya |

## Database (Supabase, region ap-southeast-1)

| Julukan | Project ref | Dipakai oleh | Catatan |
|---|---|---|---|
| **Utama** | `svcmybsziaelwwdrnzcv` (loonars-private-living) | villa, MK Connect, loonars, Istri | **Dipakai bersama.** Cegah tabrakan nama: MK Connect pakai awalan `mkc_`, Istri `istri_`, villa EL `el_`. ±100 job pg_cron. |
| **MKH** | `gluoioiimapyhchdasfl` | MKH Property, Loonars 2, AI Advisor, Sales Siteplan | 9 job pg_cron (`cfo-*`, `loonars2-*`, `sync-*`). Sempat offline 2026-11-19 lalu pulih. |

Kedua DB saling kirim data lewat pg_net (`sync_dispatch_pending` /
`sync_collect_responses` tiap menit di kedua sisi, `cfo_kirim_snapshot_mkh`).

## Siapa memanggil siapa

```
Tamu ──► loonars.id ──► villa-api (Edge Function, DB Utama) ◄── living.haluoleo.id (staf villa)
                              │
                              ├──► MK Connect /api/wa/send ──► WhaCenter ──► WhatsApp
                              └──► MKH (RPC villa_laporan_terima / villa_income_sync)

Cloudbeds (OTA, 2 akun: PL & EL) ◄──► villa (/api/cron/sync-cloudbeds-*, webhook /api/webhooks/cloudbeds*)

pg_cron DB Utama ──automation_post()──► mkh.haluoleo.id/api/...   (MK Connect)
                 ──villa_cron_post()──► villa-api /cron/...        (Villa)
                 ──net.http_get()─────► living.haluoleo.id/api/cron/... (Villa)

MK Connect ──sync-inbound──► MKH Property (pembayaran, gaji, komisi, nota WA)
Sales Siteplan ──► MKH (loonars_fee, loonars_siteplan, aset) & Utama (employees)
AI Advisor (Vercel) ──► MKH (advisor_*, cfo_*)
```

Sumber: `villa/docs/project-memory/ARCHITECTURE.md`, `Mkhsistem/supabase/migrations/0176_automation_hardening.sql`
(`automation_post` → `automation_config.app_base_url`), `mkh-properti/docs/project-memory/PROJECT_CONTEXT.md`,
`mkh-properti/docs/project-memory/CURRENT_STATE.md` (2026-11-27), isi `cron.job` 2026-12-06.

## Layanan pihak ketiga

| Layanan | Untuk | Dipakai di | Kunci (nama env/setting, bukan nilai) |
|---|---|---|---|
| Cloudbeds | Channel manager OTA (PL & EL) | villa | `CLOUDBEDS_*`, `CLOUDBEDS2_*`, `CLOUDBEDS_*_LOONARS2` |
| WhaCenter | Kirim/terima WhatsApp | MK Connect (villa meminjam lewat `/api/wa/send`) | `WHACENTER_*`, `integration_settings.vercel_bridge` |
| Gemini (Google) | AI konten, CCTV, FRIDAY | MK Connect | di env MK Connect |
| Anthropic | AI di website | loonars | `ANTHROPIC_API_KEY` |
| EZVIZ | Snapshot CCTV | villa | `EZVIZ_*` |
| Moobi | Channel manager EL (rencana migrasi) | villa | `MOOBI_WEBHOOK_TOKEN_EL` |
| Vercel | Hosting semua web | semua | — |

## Aturan owner yang berlaku lintas sistem

- **Uang perlu persetujuan owner** (harga tamu, bagi hasil/dividen investor,
  pembayaran, perubahan skema DB, saklar yang membuat sistem mengubah harga
  sendiri). Sumber: `villa/CLAUDE.md` "MERGE AUTHORITY".
- **Tidak ada sarapan gratis** untuk tamu di mana pun. Sumber: `loonars/CLAUDE.md` (2026-10-09).
- **Tidak ada transaksi tunai** — hanya QRIS sistem. Sumber: `Mkhsistem` CURRENT_STATE 2026-11-26 (migrasi 0330).
- Pesan sistem ke staf **tidak membawa nama owner**; sistem bersuara sebagai
  CFO. Sumber: `mkh-properti/CLAUDE.md` (2026-11-10).
- Repo yang publik (`Istri`, `loonars-sales` per 2026-12-06; `Mkhsistem` dulu publik, kini private):
  tidak boleh berisi kredensial asli.
