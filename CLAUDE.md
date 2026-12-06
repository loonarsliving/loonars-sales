# CLAUDE — loonars-sales (Security Agent + Basis Pengetahuan)

Repo ini punya dua peran:
1. **Security Agent** (`agent/`) — pemeriksa keamanan & kestabilan 5 sistem.
2. **Basis pengetahuan** (`knowledge/`) — penjelasan seluruh sistem Loonars untuk
   divisi IT, supaya tidak ada yang menebak atau belajar dari nol.

## Saat ditanya tentang sistem (mis. oleh divisi IT)

1. Mulai dari `knowledge/README.md` → `PETA-SISTEM.md` → `sistem/<repo>.md`.
   Untuk "rusak di mana / apa yang harus dibenahi": `MASALAH-TERBUKA.md`,
   `RUNBOOK.md`, dan issue `🛡️ Laporan Security Agent` (kondisi terbaru).
2. Untuk detail (rute, cron, env var, migrasi): `knowledge/generated/<repo>.md`.
3. **Verifikasi sebelum menyatakan fakta.** Bila repo sumber tersedia di sesi
   (mis. `/home/user/<repo>`), cek kodenya; bila ada akses Supabase/Vercel,
   cek kondisi live. Dokumen bisa usang — `knowledge/sources.json` mencatat
   commit terakhir yang diverifikasi.
4. Yang tidak bisa dipastikan dijawab **"BELUM DIKETAHUI"** + cara memastikannya.
   Jangan mengarang perilaku `villa-api` atau sistem lain.
5. Sebutkan sumbernya (file, commit, tanggal keputusan owner).
6. Setelah menemukan fakta baru yang terverifikasi, perbarui kartu di
   `knowledge/sistem/` dan naikkan `verifiedCommit` di `sources.json`.
   `knowledge/generated/` jangan diedit manual (ditimpa agent tiap minggu).

## Aturan agent (tetap)

- Agent **hanya membaca & melapor**. Jangan menambah kode yang mematikan cron,
  menulis ke database, mengubah konfigurasi, deploy, atau memanggil endpoint
  yang mengubah data / berbayar (AI, WhatsApp). Baca `agent/RULES.md` dulu.
- Batas beban di `agent/config.json → limits` dan jadwal di
  `.github/workflows/security-agent.yml` tidak dinaikkan tanpa persetujuan owner.
- Akses DB hanya lewat `security_agent.snapshot()`; tanpa data pribadi
  (email, IP, HP, data tamu). `agent/sql/` dijalankan owner, bukan otomatis.

## Aturan repo

- Tidak boleh ada rahasia (password, API key, token, isi `.env`) di mana pun.
- Repo ini harus **private** selama `knowledge/` berisi detail arsitektur & celah.
- Halaman sales lama (`index.html`, `cek-unit.html`) masih live dan menulis ke DB
  MKH (komisi `loonars_fee`, siteplan, aset) — jangan dihapus tanpa izin owner.
- Aturan owner lintas sistem (uang perlu persetujuan, tanpa sarapan gratis,
  tanpa tunai, dll.): `knowledge/PETA-SISTEM.md`.
