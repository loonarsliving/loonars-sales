# CLAUDE — loonars-sales (Security Agent)

Repo ini adalah **Security Agent** untuk 5 sistem Loonars. Baca
`agent/RULES.md` sebelum mengubah apa pun di `agent/`.

Aturan tetap:

- Agent **hanya membaca & melapor**. Jangan menambah kode yang mematikan cron,
  menulis ke database, mengubah konfigurasi, deploy, atau memanggil endpoint
  yang mengubah data / berbayar (AI, WhatsApp).
- Batas beban di `agent/config.json → limits` dan jadwal di
  `.github/workflows/security-agent.yml` tidak dinaikkan tanpa persetujuan owner.
- Akses DB hanya lewat `security_agent.snapshot()`; jangan beri role agent
  akses tabel langsung, dan jangan kembalikan data pribadi (email, IP, HP, tamu).
- `agent/sql/` berisi perubahan database produksi yang **dijalankan owner**,
  bukan otomatis.
- Repo ini publik saat dibuat: jangan pernah commit rahasia atau hasil scan.
- Halaman sales lama (`index.html`, `cek-unit.html`) masih live di Vercel —
  jangan dihapus tanpa izin owner.
