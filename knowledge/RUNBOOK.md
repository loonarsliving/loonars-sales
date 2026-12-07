# Runbook — gejala → di mana mencari → cara membenahi

Setiap temuan Security Agent menautkan ke bagian di sini. Prinsip: **pastikan
dulu, baru ubah.** Semua perbaikan yang menyentuh uang (harga, dividen,
pembayaran, skema DB) menunggu persetujuan owner — lihat
[PETA-SISTEM.md](PETA-SISTEM.md#aturan-owner-yang-berlaku-lintas-sistem).

Alat bantu: Supabase Dashboard (SQL Editor, Logs → Edge Functions/Postgres),
Vercel Dashboard (Deployments, Logs, Cron Jobs), GitHub Actions.

---

## uptime
**Gejala:** situs/`/api/health` tidak bisa diakses, HTTP 5xx, lambat.

1. Buka situsnya sendiri dari HP (bukan Wi-Fi kantor) — pastikan bukan masalah jaringan agent.
2. Vercel → project terkait → **Deployments**: apakah deploy terakhir gagal / baru saja masuk? Bila deploy baru penyebabnya → **Promote** deploy sebelumnya (rollback instan), lalu perbaiki di branch.
3. Vercel → **Logs** (filter error) pada jam kejadian.
4. `/api/health` MK Connect `status=degraded` → masalah database: Supabase Dashboard → project **Utama** → status & Logs Postgres.
5. Semua situs mati bersamaan → cek status Vercel/Supabase (status.vercel.com, status.supabase.com) dan DNS domain `haluoleo.id`.

## cron
**Gejala:** cron gagal berulang, atau tidak berjalan sesuai jadwal.

1. Cari job-nya: `select * from cron.job where jobname = '<nama>';`
2. Riwayat: `select start_time, status, return_message from cron.job_run_details where jobid = <id> order by start_time desc limit 20;`
3. Pesan error menunjuk fungsi SQL → baca definisinya (`\df+ public.<fungsi>` atau migrasi di repo pemiliknya — lihat [generated/](generated/) bagian Cron untuk pemilik).
4. "Tidak berjalan" padahal `active = true` → cek apakah pg_cron sendiri hidup (`select * from cron.job_run_details order by start_time desc limit 5;` harus ada run beberapa menit terakhir). Bila semua berhenti → Supabase support/restart project.
5. Cron "belum pernah tercatat jalan" yang bulanan/baru dibuat biasanya wajar — tunggu jadwal berikutnya.

## cron-mati
**Gejala:** cron nonaktif (`active = false`) masih terdaftar.

Tidak membebani server, hanya membingungkan. Untuk tiap job:
1. Cari migrasi yang membuatnya (`grep -r "<nama job>" supabase/migrations` di repo pemilik) dan catatan di `docs/project-memory/CURRENT_STATE.md` — kenapa dimatikan?
2. Bila memang tidak dipakai lagi dan owner setuju → tambah **migrasi baru** di repo pemilik: `select cron.unschedule('<nama>');` (jangan hapus langsung di dashboard supaya tercatat).
3. Bila seharusnya hidup (mis. pengingat yang dicari pengguna) → aktifkan lewat migrasi baru: `select cron.alter_job(<jobid>, active := true);` setelah memastikan penyebab dimatikannya sudah beres.

## cron-target-hilang
**Gejala:** cron aktif memanggil fungsi/rute yang sudah tidak ada.

Cron tetap berjalan dan gagal tiap kali (buang kuota, isi log dengan error).
1. Cek apakah rutenya pindah nama (cari di repo: `git log --all -- '<path lama>'`).
2. Pindah → perbarui perintah cron lewat migrasi baru (`cron.alter_job(..., command := ...)`).
3. Benar-benar dihapus → `cron.unschedule` lewat migrasi baru (lihat **cron-mati**).
4. Untuk `villa_cron_post` / Edge Function: salinan `villa-api` di repo villa bisa tertinggal dari versi live — bandingkan dengan Supabase → Edge Functions → villa-api sebelum menyimpulkan.

## cron-vercel
**Gejala:** `vercel.json` menjadwalkan rute yang tidak ada → Vercel memanggil 404 terus.
Hapus entri dari `crons` di `vercel.json` repo terkait (atau kembalikan rutenya), merge ke branch produksi.

## cron-yatim
**Gejala:** ada `api/cron/<nama>` tetapi tidak dijadwalkan di mana pun.
Bukan kerusakan. Cari di `CURRENT_STATE.md` repo itu apakah dipicu manual/dari sistem lain. Bila sisa fitur lama → boleh dihapus lewat PR biasa (tidak menyentuh uang? cek dulu isinya).

## api-error
**Gejala:** panggilan HTTP dari cron/trigger (pg_net) gagal 5xx/timeout.

1. Laporan agent menyebut **cron tersangka** (dicocokkan dari menit kejadian) dan **potongan pesan error**.
2. Buka log tujuan pada jam itu: rute `living.haluoleo.id` / `mkh.haluoleo.id` → Vercel Logs; `functions/v1/...` → Supabase Logs → Edge Functions.
3. Pesan "Cloudbeds menolak … kunci" (401) → kunci API Cloudbeds kedaluwarsa/dicabut: owner membuat kunci baru (`cbat_…`) di akun Cloudbeds terkait, pasang di Vercel env (`CLOUDBEDS_API_KEY…`), redeploy.
4. "Timeout … DNS time" → masalah jaringan/DNS sesaat dari Supabase; abaikan bila sekali-sekali, selidiki bila berulang.
5. **Timeout `automation_post` belum tentu gagal.** Pemanggil berhenti menunggu setelah batas waktunya, tetapi rute tujuan bisa tetap selesai. Untuk `/api/ai/process-job` batasnya disamakan 120 dtk sejak migrasi Mkhsistem 0351 (2026-12-07; sebelumnya 25 dtk → alarm palsu). Job AI yang lama (mis. `investor_intelligence_refresh`, `cashflow_intelligence_refresh` tiap Senin 08.30–08.45 WITA) tercatat "timeout" walau selesai. Cek hasil sebenarnya: `select job_type, status, last_error from public.ai_job_queue where created_at > now() - interval '3 hours';` — `succeeded` berarti aman. Alarm WA "Otomasi gagal terkirim" (`check_automation_health`, migrasi Mkhsistem 0176) ikut menghitung timeout ini.
6. 502/504 dari Vercel tanpa pesan aplikasi → fungsi melewati batas waktu: cek `maxDuration` rute itu dan `timeout_milliseconds` di perintah cron.

## keamanan-data
**Gejala:** tabel `public` tanpa RLS.

Siapa pun dengan anon/publishable key (memang publik, ada di website) bisa membaca/mengubah tabel itu.
1. Pastikan apakah tabel itu memang untuk publik (jarang).
2. Tambah migrasi baru di repo pemilik: `alter table public.<t> enable row level security;` + policy yang dibutuhkan. **Uji dulu** di branch/staging — mengaktifkan RLS tanpa policy membuat aplikasi tidak bisa membaca tabel itu.
3. Ini perubahan skema → perlu persetujuan owner.

## login
**Gejala:** banyak login gagal dari satu IP / lonjakan harian.
1. Supabase SQL: `select ip_address, count(*) from public.mkc_login_attempts where not success and attempted_at > now() - interval '1 hour' group by 1 order by 2 desc;`
2. Satu IP menebak banyak akun → blokir IP di Vercel Firewall (project MK Connect).
3. Satu akun digempur → minta pemilik akun ganti password.

## kebocoran-rahasia
**Gejala:** kunci rahasia (service_role, private key, token) ada di repo.

Menghapus dari file **tidak cukup** — kunci tetap ada di riwayat git dan mungkin sudah tersalin.
1. **Rotasi dulu**: buat kunci baru di layanan asal (Supabase → Settings → API Keys; GitHub → Settings → Tokens; dst.), pasang di env Vercel/Supabase, nonaktifkan kunci lama.
2. Baru hapus dari kode (pindahkan ke env var).
3. Cek log layanan untuk pemakaian mencurigakan selama kunci bocor.

## dependensi
**Gejala:** `npm audit` menemukan celah kritis/tinggi di dependensi produksi.
1. Di repo terkait: `npm audit --omit=dev` untuk detail & versi perbaikan.
2. Naikkan versi di branch baru, jalankan `npm run build` + tes, buka PR. Untuk `next` lompatan versi mayor (15 → 16) **bukan** perbaikan kecil — rencanakan terpisah dan baca catatan migrasinya.
3. Merge setelah CI hijau dan cek manual halaman utama.

## workflow
**Gejala:** GitHub Actions terjadwal gagal (mis. `backup.yml` MK Connect).
Buka tautan run di laporan → lihat langkah yang merah. Backup gagal = prioritas, karena berarti tidak ada cadangan baru.

## database
**Gejala:** agent tidak bisa membaca database.
- "function security_agent.snapshot does not exist" / "permission denied" → jalankan ulang `agent/sql/setup-security-agent.sql` di project itu.
- "password authentication failed" → password role `security_agent_ro` berubah; perbarui secret `DB_URL_*`.
- Timeout/koneksi ditolak → project DB mungkin down: cek Supabase Dashboard (pernah terjadi pada DB MKH 2026-11-19).

## pengetahuan-usang
**Gejala:** repo sumber berubah sejak dokumen di `knowledge/sistem/` terakhir diverifikasi.
Baca perubahan (`CURRENT_STATE.md` repo itu, bagian teratas), perbarui kartu sistemnya, lalu naikkan `verifiedCommit` di `knowledge/sources.json`.

## agent
Error internal agent → buka log run di GitHub Actions; perbaiki di `agent/` (lihat `agent/RULES.md`).
