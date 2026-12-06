# loonars-sales → Loonars Security Agent & Basis Pengetahuan

Repo ini berisi:

1. **Security Agent** — pemeriksa otomatis (hanya-baca) untuk keamanan,
   kestabilan, error API, dan cron yang tidak terpakai di 5 sistem Loonars —
   villa, Mkhsistem (MK Connect), mkh-properti, loonars, Istri. Setiap temuan
   menunjuk **di mana kerusakannya** dan **cara membenahinya**.
   Kode: [`agent/`](agent/) · Aturan & batas beban: [`agent/RULES.md`](agent/RULES.md)
2. **Basis pengetahuan** — [`knowledge/`](knowledge/): penjelasan seluruh sistem
   untuk divisi IT (peta sistem, kartu per sistem, masalah terbuka, runbook,
   inventaris otomatis dari kode yang diperbarui tiap minggu).

Jadwal: [`.github/workflows/security-agent.yml`](.github/workflows/security-agent.yml)

> Halaman sales lama (`index.html`, `cek-unit.html`, `vercel.json`) **masih
> dibiarkan** di root dan tetap disajikan Vercel seperti sebelumnya. Kode agent
> dikecualikan dari deploy lewat `.vercelignore`.

## Cara mengaktifkan (sekali saja, oleh owner)

1. **Jadikan repo ini private** (Settings → General → Change visibility).
   Selama publik, agent menyembunyikan detail temuan.
2. **Akses database hanya-baca** — jalankan
   [`agent/sql/setup-security-agent.sql`](agent/sql/setup-security-agent.sql) di
   SQL Editor Supabase untuk kedua project, lalu set password role
   `security_agent_ro` di sana.
3. **Secrets GitHub** (Settings → Secrets and variables → Actions):

   | Secret | Isi |
   |---|---|
   | `DB_URL_MAIN` | connection string pooler project `svcmybsziaelwwdrnzcv`, user `security_agent_ro.svcmybsziaelwwdrnzcv` |
   | `DB_URL_MKH` | sama, untuk project `gluoioiimapyhchdasfl` |
   | `AGENT_REPO_TOKEN` | fine-grained PAT: 5 repo di atas, izin **Contents: Read** + **Actions: Read** saja (juga dipakai untuk cek kesegaran `knowledge/`) |
   | `DB_CA_CERT` | (opsional) sertifikat CA Supabase agar TLS diverifikasi |

4. Merge ke `main` — GitHub hanya menjalankan jadwal dari branch default.
   Uji manual: Actions → Security Agent → Run workflow.

Tanpa secret, agent tetap jalan dan mencatat pemeriksaan mana yang dilewati.

## Menjalankan lokal

```bash
cd agent && npm install
npm test
REPO_IS_PRIVATE=true node run.mjs --mode=daily   # repo lain diharapkan di ./repos/<nama>
node knowledge.mjs                                # perbarui knowledge/generated/
```
