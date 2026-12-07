# Masalah Terbuka

Daftar kerusakan, risiko, dan pekerjaan setengah jadi — **dengan sumber**.
Disusun 2026-12-06. Kondisi live yang berubah tiap jam ada di issue
`🛡️ Laporan Security Agent`; file ini untuk konteks dan riwayat keputusan.

Status: 🔴 rusak sekarang · 🟠 risiko keamanan · 🟡 menunggu keputusan owner · 🔵 kerapian

---

## 🔴 1. Sinkron Cloudbeds Excellent Living berhenti — kunci API ditolak
- **Gejala:** cron `villa-sync-cloudbeds-el` (tiap 10 menit, menit 2/12/22/…) mendapat HTTP 502 berisi `"Cloudbeds menolak semua kunci Excellent Living","status":401`. 36 kali dalam 6 jam terakhir pada 2026-12-06 (dari `net._http_response`); menurut catatan villa sudah terjadi **sejak 3 Des 03.52 WIB**.
- **Dampak:** booking OTA EL baru tidak masuk ke sistem villa → risiko kamar dijual dua kali; harga/ketersediaan EL tidak tersinkron.
- **Perbaikan:** owner membuat kunci `cbat_…` baru di akun Cloudbeds EL, pasang di Vercel project villa env `CLOUDBEDS_API_KEY_LOONARS2`, redeploy. Alternatif yang sedang direncanakan: migrasi EL ke Moobi (`villa/docs/project-memory/MIGRASI_EL_MOOBI.md`) — belum siap ("Pemetaan API Moobi belum …").
- **Sumber:** `villa/docs/project-memory/CURRENT_STATE.md` bagian 2026-12-04; query `net._http_response` 2026-12-06.

## 🟠 2. Kunci service_role DB MKH yang pernah bocor belum dirotasi
- Kunci `service_role` project `gluoioiimapyhchdasfl` pernah tayang di website (20 Jun–25 Jul 2026). Hanya dihapus dari kode, **tidak pernah dirotasi** → bisa melewati semua RLS.
- Per 2026-11-27 sebagian besar pemakai sudah pindah ke kunci baru; yang tersisa: advisor Istri (dibiarkan, keputusan owner) dan 7 Edge Function lama (`kos-api`, `notify-telegram`, `print-receipt`, `jarvis-chat`, `jarvis-data`, `create-user`, `create-admin-user`). `kos-api` memakai token statis yang tertulis di repo publik `Kos`.
- **Perbaikan:** owner menonaktifkan legacy API keys (Supabase → Settings → API Keys). Kunci legacy juga hanya berlaku sampai akhir 2026.
- **Status live sesudah 2026-11-27: BELUM DIKETAHUI** — cek di dashboard apakah legacy keys sudah dinonaktifkan.
- **Sumber:** `mkh-properti/docs/project-memory/CURRENT_STATE.md` bagian 2026-11-27.

## 🟠 3. Celah keamanan di library produksi (npm audit 2026-12-06)
| Repo | Kritis | Tinggi |
|---|---|---|
| villa | `next`, `jspdf` | `dompurify`, `postcss`, `sharp`, `source-map-js`, `zod` |
| loonars | `next`, `jspdf` | `dompurify`, `nanoid`, `postcss`, `sharp`, `source-map-js` |
| mkh-properti | `next` | `postcss`, `sharp`, `source-map-js` |
| Istri | `next` | `nanoid`, `postcss`, `sharp`, `source-map-js` |
| Mkhsistem | — | `ws` |

`jspdf` → 4.2.1 adalah lompatan versi mayor; uji pembuatan PDF (invoice, laporan investor). Lihat [RUNBOOK#dependensi](RUNBOOK.md#dependensi).

## 🟠 4. Repo publik
`loonars-sales` (repo ini) dan `Istri` publik per 2026-12-06. Repo ini harus
private sebelum `knowledge/` dan laporan agent dipakai. `Istri` berisi kode AI
Advisor yang memanggil DB MKH.

## 🟡 5. Pengingat WhatsApp Catatanku (Istri) tidak berjalan
- Ketiga cron `istri-wa-reminders`, `istri-wa-daily-tip`, `istri-wife-daily-digest` **nonaktif** dan belum pernah tercatat jalan dalam 7 hari, padahal commit terakhir repo Istri (`a5596ba`) justru mengatur digest harian jam 10.
- **BELUM DIKETAHUI** apakah sengaja dimatikan. Tanyakan owner sebelum mengaktifkan.

## 🟡 6. Fitur menyentuh uang yang dibangun tapi belum di-merge (menunggu owner)
Dari `villa/docs/project-memory/CURRENT_STATE.md`: perpanjang menginap + QRIS di Front Desk (2026-11-25), checklist dana masuk / mutasi bank (2026-10-29), mesin harga naik s/d 30% saat okupansi tinggi (2026-10-27), harga website vs Agoda/OTA (2026-10-07, 2026-10-13), kode referral karyawan (2026-10-02).
Dari `mkh-properti`: Meja Kerja AI CFO (2026-11-01, migrasi 0058 belum diterapkan), upgrade institutional reporting (2026-11-02).
Dari `Mkhsistem`: jembatan mutasi bank villa (2026-10-29), lead WA iklan Jogja (0303, 2026-10-25).
Status tiap item bisa sudah berubah — cek bagian terkait di CURRENT_STATE repo masing-masing.

## ✅ 6b. Alarm palsu "Otomasi gagal terkirim" (/api/ai/process-job) — SELESAI
- 2026-12-07 09.30–09.47 WITA: 21 panggilan tercatat timeout, tetapi **semua job AI di `ai_job_queue` berstatus `succeeded`**. Penyebab: `automation_post(..., 25000)` menunggu 25 dtk, rute boleh 120 dtk; job mingguan Senin (investor & cashflow intelligence) lebih lama dari 25 dtk. Gemini sempat "circuit breaker open" lalu pulih lewat retry.
- `/api/ai/process-job` **penting** (semua job AI MK Connect, termasuk balasan AI WhatsApp ke lead) — jangan dimatikan.
- **DIPERBAIKI 2026-12-07 (owner: "Ya"):** migrasi Mkhsistem `0351_process_job_timeout_120s.sql` — timeout pemanggilan jadi 120000 ms, sama dengan `maxDuration` rute. Diterapkan ke DB Utama dan diverifikasi. Bila alarm ini muncul lagi, itu kegagalan sungguhan (job > 120 dtk atau aplikasi down).
- **Sumber:** `automation_dispatch_log` & `ai_job_queue` 2026-12-07; `Mkhsistem/supabase/migrations/0176_automation_hardening.sql`; `app/api/ai/process-job/route.ts` (`maxDuration = 120`).

## 🔵 7. 19 cron nonaktif masih terdaftar di DB Utama
`ai-daily-motivation`, `attendance-checkin-reminder-daily`, `attendance-forgot-checkout-daily`, `construction-progress-assessment-dispatch`, `construction-progress-report`, `construction-target-reminder-daily`, `construction-tukang-teaching-daily`, `construction-weekly-report`, `crm-ad-lead-monitoring-15min`, `crm-promo-cadence-dispatch`, `crm-promo-sends-worker`, `crm-sales-conduct-monitoring-hourly`, `friday-executive-briefing-daily`, `friday-holding-briefing-daily`, `istri-wa-daily-tip`, `istri-wa-reminders`, `istri-wife-daily-digest`, `markom-content-publish-worker`, `markom-reconcile-zernio-publish-status`.
Tidak membebani server. Bersihkan lewat migrasi setelah dipastikan tidak dipakai — [RUNBOOK#cron-mati](RUNBOOK.md#cron-mati).

## 🔵 8. Rute cron villa tanpa jadwal
`/api/cron/cek-ketersediaan`, `/api/cron/investor-bank-reminder`, `/api/cron/generate-pricing-recommendations` — tidak ada di `vercel.json` maupun pg_cron. Tidak berbahaya; pastikan sisa atau dipicu manual.

## Yang sudah dicek dan aman (2026-12-06)
- Tidak ada job pg_cron yang gagal dalam 7 hari di kedua DB.
- Semua cron aktif menunjuk fungsi/rute yang ada (dicek ke kode Mkhsistem, villa, dan salinan `villa-api`).
- Semua tabel `public` di DB Utama memakai RLS.
- `automation_config.cron_secret` terisi → endpoint cron MK Connect tidak fail-open.
- Tidak ada kunci rahasia (service_role, private key, token) di kode kelima repo (branch default).
- Login gagal 24 jam terakhir: 0.
