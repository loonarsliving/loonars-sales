// Analisis snapshot database: cron macet/gagal/mati, cron yang menembak
// fungsi/rute yang sudah dihapus, error HTTP keluar, tabel tanpa RLS,
// dan lonjakan login gagal.

import { previousFire } from "./cron-expr.mjs";
import { routeExists } from "./repo-checks.mjs";

const fmt = (d) => (d ? new Date(d).toISOString().replace(".000Z", "Z") : "belum pernah");

export function analyzeCronHealth(db, snap, config, findings, now) {
  const { cronLookbackDays, cronGraceMinutes } = config.limits;
  const jobs = snap.cron_jobs ?? [];
  const inactive = jobs.filter((j) => !j.active);
  const unparseable = [];

  for (const j of jobs.filter((x) => x.active)) {
    const label = `${db.name}: cron \`${j.jobname}\``;

    if (j.fails_24h > 0) {
      const sev = j.last_status === "failed" && j.fails_24h >= 3 ? "critical" : "high";
      findings.add(sev, "Cron", `${label} gagal ${j.fails_24h}× dalam 24 jam`, j.last_fail_msg ?? "");
    }

    const expected = previousFire(
      j.schedule,
      new Date(now.getTime() - cronGraceMinutes * 60_000),
      cronLookbackDays,
    );
    if (expected === null) {
      // Jadwal bulanan/tahunan (di luar jendela riwayat 7 hari) atau format non-standar.
      if (!/^\s*\S+\s+\S+\s+\S+\s+\S+\s+\S+\s*$/.test(j.schedule)) unparseable.push(j.jobname);
      continue;
    }
    const last = j.last_run ? new Date(j.last_run) : null;
    if (!last) {
      // Belum pernah tercatat jalan. Kalau di jendela riwayat hanya ada SATU
      // jadwal, bisa jadi job-nya baru dibuat sesudah jadwal itu lewat.
      const earlier = previousFire(j.schedule, new Date(expected.getTime() - 60_000), cronLookbackDays);
      const windowStart = now.getTime() - cronLookbackDays * 86_400_000;
      if (!earlier || earlier.getTime() < windowStart) {
        findings.add("low", "Cron", `${label} belum pernah tercatat jalan`, `jadwal \`${j.schedule}\`, seharusnya ${fmt(expected)} — wajar bila job baru dibuat sesudahnya`);
        continue;
      }
    }
    if (!last || last.getTime() < expected.getTime() - 2 * 60_000) {
      findings.add(
        "high",
        "Cron",
        `${label} tidak berjalan sesuai jadwal`,
        `jadwal \`${j.schedule}\` seharusnya jalan ${fmt(expected)}, terakhir jalan ${fmt(last)}`,
      );
    }
  }

  if (unparseable.length) {
    findings.skip("Cron", `${db.name}: jadwal non-standar tidak dicek keterlambatannya: ${unparseable.join(", ")}`);
  }
  return { inactive };
}

export function analyzeDeadCrons(db, inactive, findings) {
  if (!inactive.length) return;
  findings.add(
    "low",
    "Cron mati",
    `${db.name}: ${inactive.length} cron nonaktif masih terdaftar`,
    `Kandidat dibersihkan (cron.unschedule) bila memang tidak dipakai lagi: ${inactive
      .map((j) => j.jobname)
      .join(", ")}`,
  );
}

/** Cron AKTIF yang tujuannya sudah hilang = jalan terus tapi sia-sia/ error. */
export function analyzeCronTargets(db, snap, config, repos, findings) {
  const fnSet = new Set(snap.public_functions ?? []);
  const helpers = config.cronHelpers ?? {};
  const unverifiable = new Set();
  const repoByName = Object.fromEntries(repos.map((r) => [r.name, r]));
  const repoByHost = {};
  for (const r of repos) for (const h of r.hosts ?? []) repoByHost[h] = r;

  for (const j of (snap.cron_jobs ?? []).filter((x) => x.active)) {
    const cmd = j.command ?? "";
    const label = `${db.name}: cron \`${j.jobname}\``;

    for (const [, fn] of cmd.matchAll(/\bpublic\.(\w+)\s*\(/g)) {
      if (!fnSet.has(fn)) {
        findings.add("high", "Cron → target hilang", `${label} memanggil fungsi \`public.${fn}\` yang sudah tidak ada`, "Cron tetap jalan tapi selalu gagal");
      }
    }

    for (const [, helper, path] of cmd.matchAll(/\b(\w+_post)\s*\(\s*'([^']+)'/g)) {
      const h = helpers[helper];
      if (!h) continue;
      if (!h.repo) {
        unverifiable.add(`${helper} → ${h.target}`);
        continue;
      }
      const repo = repoByName[h.repo];
      if (!repo?.available) continue;
      if (!routeExists(repo, path)) {
        findings.add("high", "Cron → target hilang", `${label} memanggil \`${path}\` yang tidak ada di repo ${repo.name}`, "Kemungkinan rute sudah dihapus tapi cron-nya masih jalan");
      }
    }

    for (const [, host, path] of cmd.matchAll(/https:\/\/([a-z0-9.-]+)(\/[^'"\s?]*)/gi)) {
      if (host.endsWith(".supabase.co")) {
        unverifiable.add(`URL Edge Function ${path.split("/").slice(0, 4).join("/")}`);
        continue;
      }
      const repo = repoByHost[host];
      if (!repo?.available) continue;
      if (!routeExists(repo, path)) {
        findings.add("high", "Cron → target hilang", `${label} memanggil https://${host}${path} yang tidak ada di repo ${repo.name}`, "Kemungkinan rute sudah dihapus tapi cron-nya masih jalan");
      }
    }
  }

  if (unverifiable.size) {
    findings.skip("Cron → target", `${db.name}: tujuan di luar repo, tidak diverifikasi: ${[...unverifiable].join("; ")}`);
  }
}

export function analyzeHttp(db, snap, findings) {
  const rows = snap.http_24h;
  if (!rows) return;
  const total = rows.reduce((a, r) => a + Number(r.count), 0);
  const bad = rows.filter((r) => r.status === "timeout/error" || Number(r.status) >= 500);
  const badCount = bad.reduce((a, r) => a + Number(r.count), 0);
  if (!badCount) return;
  const pct = total ? (badCount / total) * 100 : 0;
  const sev = pct >= 5 || badCount >= 50 ? "high" : "medium";
  findings.add(
    sev,
    "API error",
    `${db.name}: ${badCount} dari ${total} panggilan HTTP dari cron/trigger gagal (24 jam)`,
    `${bad.map((r) => `${r.status}: ${r.count}`).join(", ")} — lacak di log Vercel / Edge Function pada jam yang sama`,
  );
}

export function analyzeSecurity(db, snap, findings) {
  for (const t of snap.tables_without_rls ?? []) {
    findings.add("high", "Keamanan data", `${db.name}: tabel \`public.${t}\` tanpa RLS`, "Bisa dibaca/diubah siapa pun yang memegang anon key (yang memang publik)");
  }
  const lf = snap.login_failures;
  if (lf) {
    const perIp = db.loginFailAlertPerIpPerHour ?? 20;
    const day = db.loginFailAlert24h ?? 200;
    if (lf.max_failed_from_one_ip_1h >= perIp) {
      findings.add("high", "Login", `${db.name}: ${lf.max_failed_from_one_ip_1h} login gagal dari satu IP dalam 1 jam`, "Indikasi tebak-password (brute force)");
    }
    if (lf.failed_24h >= day) {
      findings.add("medium", "Login", `${db.name}: ${lf.failed_24h} login gagal dalam 24 jam`, `ambang ${day}`);
    }
  }
}
