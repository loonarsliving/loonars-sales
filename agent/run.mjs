#!/usr/bin/env node
// Loonars Security Agent — pemeriksa keamanan & kestabilan untuk 5 repo/
// sistem produksi. HANYA MEMBACA & MELAPOR. Aturan beban: agent/RULES.md.
//
// Pemakaian:  node agent/run.mjs --mode=quick|daily|weekly [--config=path]
//
// quick  (tiap 3 jam): uptime + kesehatan cron + error HTTP + RLS/login
// daily  (1×/hari)   : quick + cron mati + cron→target hilang + cron Vercel
//                      + rute cron yatim + workflow terjadwal + scan rahasia
//                      + kesegaran basis pengetahuan (knowledge/)
// weekly (1×/minggu) : daily + npm audit dependensi produksi

import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { Findings, SEVERITY, toMarkdown } from "./lib/report.mjs";
import { runHealthChecks } from "./lib/health.mjs";
import {
  analyzeCronHealth,
  analyzeCronTargets,
  analyzeDeadCrons,
  analyzeHttp,
  analyzeSecurity,
} from "./lib/db-checks.mjs";
import {
  auditDependencies,
  checkOrphanCronRoutes,
  checkScheduledWorkflows,
  checkVercelCrons,
  scanSecrets,
} from "./lib/repo-checks.mjs";
import { checkKnowledgeFreshness } from "./lib/knowledge-checks.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const arg = (name, def) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split("=")[1] ?? def;

const MODES = ["quick", "daily", "weekly"];
const mode = arg("mode", "quick");
if (!MODES.includes(mode)) {
  console.error(`mode harus salah satu dari: ${MODES.join(", ")}`);
  process.exit(2);
}
const level = MODES.indexOf(mode);
const config = JSON.parse(readFileSync(arg("config", join(here, "config.json")), "utf8"));
const root = resolve(process.env.AGENT_WORKDIR ?? process.cwd());
const startedAt = new Date();
const findings = new Findings();

// Anggaran request HTTP keluar per run (aturan "tidak membebani server").
const budget = {
  left: config.limits.maxHttpRequestsPerRun,
  take() {
    if (this.left <= 0) return false;
    this.left--;
    return true;
  },
};

async function main() {
  // 1. Uptime
  await runHealthChecks(config, findings, budget);

  // 2. Database (satu query per DB)
  const snapshots = [];
  for (const db of config.databases) {
    const url = process.env[db.secretEnv];
    if (!url) {
      findings.skip("Database", `${db.name}: secret ${db.secretEnv} belum di-set (lihat agent/sql/setup-security-agent.sql)`);
      continue;
    }
    try {
      const { fetchSnapshot } = await import("./lib/db.mjs");
      const { snapshot, tlsVerified } = await fetchSnapshot(url);
      snapshots.push({ db, snap: snapshot });
      if (!tlsVerified && level >= 1) {
        findings.add("low", "Agent", `${db.name}: sertifikat TLS database tidak diverifikasi`, "Isi secret DB_CA_CERT dengan sertifikat CA dari Supabase Dashboard → Database Settings");
      }
    } catch (e) {
      const msg = String(e?.message ?? e);
      const sev = /function security_agent\.snapshot|schema "security_agent"|permission denied|password authentication/i.test(msg) ? "medium" : "critical";
      findings.add(sev, "Database", `${db.name}: agent tidak bisa membaca database`, msg.slice(0, 200));
    }
  }

  const repos = config.repos.map((r) => ({ ...r, path: join(root, r.path), available: existsSync(join(root, r.path, ".git")) || existsSync(join(root, r.path, "package.json")) }));
  const missingRepos = repos.filter((r) => !r.available).map((r) => r.name);
  if (level >= 1 && missingRepos.length) {
    findings.skip("Repo", `tidak ter-checkout (AGENT_REPO_TOKEN?): ${missingRepos.join(", ")}`);
  }

  for (const { db, snap } of snapshots) {
    const { inactive } = analyzeCronHealth(db, snap, config, findings, startedAt);
    analyzeHttp(db, snap, findings);
    analyzeSecurity(db, snap, findings);
    if (level >= 1) {
      analyzeDeadCrons(db, inactive, findings);
      analyzeCronTargets(db, snap, config, repos, findings);
    }
  }

  // 3. Repo (mode harian ke atas)
  if (level >= 1) {
    const allCronCommands = snapshots.flatMap(({ snap }) => (snap.cron_jobs ?? []).map((j) => j.command ?? ""));
    const allDbsRead = snapshots.length === config.databases.length;
    for (const repo of repos.filter((r) => r.available)) {
      const vercelPaths = checkVercelCrons(repo, findings);
      if (allDbsRead) checkOrphanCronRoutes(repo, vercelPaths, allCronCommands, findings);
      await checkScheduledWorkflows(repo, config.owner, process.env.AGENT_REPO_TOKEN, findings);
      scanSecrets(repo, findings);
      if (level >= 2) auditDependencies(repo, findings);
    }
    if (!allDbsRead) findings.skip("Cron yatim", "butuh akses ke semua database agar tidak salah tandai");
    await checkKnowledgeFreshness(join(here, "..", "knowledge"), config, process.env.AGENT_REPO_TOKEN, findings);
  }
}

async function publish() {
  const redact = process.env.REPO_IS_PRIVATE !== "true";
  const md = toMarkdown(findings, { mode, startedAt, redact });
  console.log(md);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${md}\n`);

  // Ringkasan mesin-baca untuk langkah berikutnya di workflow.
  const worst = findings.worst();
  const out = { mode, worst, fingerprint: findings.fingerprint(), counts: Object.fromEntries(Object.keys(SEVERITY).map((s) => [s, findings.count(s)])) };
  writeFileSync(join(root, "agent-result.json"), JSON.stringify(out, null, 2));

  // Laporan ke satu issue (bukan issue baru tiap run) — hanya kalau repo private.
  const token = process.env.GITHUB_TOKEN;
  const repoSlug = process.env.GITHUB_REPOSITORY;
  if (!redact && token && repoSlug) {
    try {
      await upsertIssue(token, repoSlug, md, out);
    } catch (e) {
      console.error(`Gagal memperbarui issue laporan: ${e.message}`);
    }
  }
  return out;
}

async function gh(token, method, url, body) {
  const res = await fetch(`https://api.github.com${url}`, {
    method,
    headers: { authorization: `Bearer ${token}`, accept: "application/vnd.github+json", "user-agent": "loonars-security-agent", "content-type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`${method} ${url} → ${res.status}`);
  return res.status === 204 ? null : res.json();
}

async function upsertIssue(token, repoSlug, md, out) {
  const label = "security-agent";
  const marker = "<!-- security-agent:fingerprint:";
  const open = await gh(token, "GET", `/repos/${repoSlug}/issues?state=open&labels=${label}&per_page=1`);
  const fpLine = `${marker}${Buffer.from(out.fingerprint).toString("base64")} -->`;
  const body = `${md}\n\n${fpLine}`;
  if (!open.length) {
    if (out.worst === "ok" || SEVERITY[out.worst].rank < SEVERITY.medium.rank) return;
    await gh(token, "POST", `/repos/${repoSlug}/issues`, { title: config.reportIssueTitle, body, labels: [label] });
    return;
  }
  const issue = open[0];
  const prevFp = issue.body?.match(/<!-- security-agent:fingerprint:([^ ]*) -->/)?.[1];
  const prev = prevFp ? Buffer.from(prevFp, "base64").toString() : "";
  await gh(token, "PATCH", `/repos/${repoSlug}/issues/${issue.number}`, { body });
  // Komentar (= notifikasi email) HANYA bila daftar temuan penting berubah.
  if (prev !== out.fingerprint) {
    const comment =
      out.fingerprint === ""
        ? "✅ Semua temuan penting sudah beres."
        : `Ada perubahan temuan (terburuk: ${SEVERITY[out.worst]?.label ?? out.worst}). Lihat isi issue di atas.`;
    await gh(token, "POST", `/repos/${repoSlug}/issues/${issue.number}/comments`, { body: comment });
  }
}

try {
  await main();
} catch (e) {
  findings.add("high", "Agent", "Agent berhenti karena error internal", String(e?.stack ?? e).slice(0, 300));
}
const out = await publish();
// Job ditandai gagal bila ada temuan KRITIS → GitHub mengirim email ke owner.
process.exit(out.worst === "critical" ? 1 : 0);
