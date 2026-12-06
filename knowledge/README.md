# Basis Pengetahuan Sistem Loonars

Tujuan: siapa pun yang baru masuk (misalnya divisi IT) bisa paham **seluruh
sistem, di mana letak kerusakan, dan apa yang harus dibenahi** tanpa menebak
dan tanpa belajar dari nol.

## Urutan membaca

| # | File | Isi |
|---|---|---|
| 1 | [PETA-SISTEM.md](PETA-SISTEM.md) | Gambaran besar: 6 aplikasi, 2 database, siapa memanggil siapa |
| 2 | [sistem/](sistem/) | Satu kartu per sistem: fungsi, teknologi, deploy, aturan owner, titik rawan |
| 3 | [MASALAH-TERBUKA.md](MASALAH-TERBUKA.md) | Daftar kerusakan & pekerjaan yang belum selesai, dengan sumber dan tanggal |
| 4 | [RUNBOOK.md](RUNBOOK.md) | Gejala → di mana mencari → cara membenahi (dipakai untuk setiap temuan agent) |
| 5 | [generated/](generated/) | Inventaris **otomatis** dari kode: semua halaman, API, cron, env var, migrasi |

## Tiga lapis kebenaran (paling dipercaya di atas)

1. **Kondisi live** — database, Vercel, Supabase. Laporan Security Agent
   (issue `🛡️ Laporan Security Agent`) membaca ini tiap 3 jam.
2. **Kode di repo** — `generated/` diperbarui otomatis tiap minggu dari kode.
3. **Dokumen tulisan** — `sistem/`, `PETA-SISTEM.md`, dan
   `docs/project-memory/` di tiap repo. Bisa usang; agent memberi tanda bila
   repo sumbernya berubah sejak terakhir diverifikasi (lihat `sources.json`).

Bila ketiganya berbeda, **yang lebih atas yang benar**, lalu perbarui dokumen di
bawahnya.

## Aturan menulis di sini

- Setiap fakta harus punya sumber (file + commit, query, atau tanggal
  keputusan owner). Yang belum pasti ditulis **`BELUM DIKETAHUI`**, bukan ditebak.
- Tidak boleh ada rahasia (password, API key, token, isi `.env`). Nama env var
  boleh, nilainya tidak.
- Repo ini harus **private** selama folder ini berisi detail arsitektur dan
  celah keamanan.

## Bertanya ke agent

Buka repo ini dengan Claude Code dan tanyakan dengan bahasa biasa, misalnya:
"kenapa booking OTA tidak masuk?", "cron apa saja yang mengirim WA?", "kalau
`/api/health` MK Connect merah, cek apa dulu?". `CLAUDE.md` di root repo
mengarahkan agent untuk menjawab dari folder ini, lalu memverifikasi ke kode/
kondisi live sebelum menyatakan sesuatu sebagai fakta.
