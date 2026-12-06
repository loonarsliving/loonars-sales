// Pemeriksaan statis atas checkout 5 repo (hanya baca file, tanpa build):
// cron Vercel, rute cron yatim, workflow terjadwal, kebocoran rahasia,
// dan audit dependensi (mingguan).

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";

const ROUTE_FILES = ["route.ts", "route.js", "route.mjs", "route.tsx"];

function listDirs(dir) {
  try {
    return readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
  } catch {
    return [];
  }
}

/** Apakah `urlPath` (mis. /api/cron/x) punya route handler di App Router repo ini? */
export function routeExists(repo, urlPath) {
  const segs = urlPath.split("?")[0].split("/").filter(Boolean);
  const walk = (dir, i) => {
    const dirs = listDirs(dir);
    // Route group "(nama)" tidak muncul di URL.
    for (const g of dirs.filter((d) => /^\(.+\)$/.test(d))) if (walk(join(dir, g), i)) return true;
    if (i === segs.length) return ROUTE_FILES.some((f) => existsSync(join(dir, f)));
    for (const d of dirs) {
      if (d === segs[i] || /^\[[^.\]][^\]]*\]$/.test(d)) {
        if (walk(join(dir, d), i + 1)) return true;
      }
      if (/^\[\[?\.\.\./.test(d)) {
        // catch-all: cocok untuk sisa segmen berapa pun
        if (ROUTE_FILES.some((f) => existsSync(join(dir, d, f)))) return true;
      }
    }
    return false;
  };
  return walk(join(repo.path, repo.appDir), 0);
}

function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch {
    return null;
  }
}

export function checkVercelCrons(repo, findings) {
  const vj = readJson(join(repo.path, "vercel.json"));
  const crons = vj?.crons ?? [];
  for (const c of crons) {
    if (!routeExists(repo, c.path)) {
      findings.add("high", "Cron Vercel", `${repo.name}: cron Vercel \`${c.path}\` (${c.schedule}) menunjuk rute yang tidak ada`, "Vercel tetap memanggilnya sesuai jadwal → 404 terus-menerus");
    }
  }
  return crons.map((c) => c.path.split("?")[0]);
}

/** Rute di api/cron/* yang tidak dijadwalkan di mana pun. */
export function checkOrphanCronRoutes(repo, scheduledPaths, allCronCommands, findings) {
  const cronDir = join(repo.path, repo.appDir, "api", "cron");
  const orphans = [];
  for (const name of listDirs(cronDir)) {
    const path = `/api/cron/${name}`;
    const referenced =
      scheduledPaths.includes(path) || allCronCommands.some((cmd) => cmd.includes(`${path}'`) || cmd.includes(`${path}?`) || cmd.includes(`${path}"`));
    if (!referenced) orphans.push(path);
  }
  if (orphans.length) {
    findings.add("info", "Cron yatim", `${repo.name}: ${orphans.length} rute cron tidak dijadwalkan di vercel.json maupun pg_cron`, `Mungkin dipicu manual/dari sistem lain, atau sisa yang bisa dihapus: ${orphans.join(", ")}`);
  }
}

export async function checkScheduledWorkflows(repo, owner, token, findings) {
  const wfDir = join(repo.path, ".github", "workflows");
  let files = [];
  try {
    files = readdirSync(wfDir).filter((f) => /\.ya?ml$/.test(f));
  } catch {
    return;
  }
  const scheduled = files.filter((f) => /^\s*-\s*cron\s*:/m.test(readFileSync(join(wfDir, f), "utf8")));
  if (!scheduled.length) return;
  if (!token) {
    findings.skip("Workflow terjadwal", `${repo.name}: AGENT_REPO_TOKEN belum di-set, status run tidak dicek (${scheduled.join(", ")})`);
    return;
  }
  for (const file of scheduled) {
    const url = `https://api.github.com/repos/${owner}/${repo.name}/actions/workflows/${file}`;
    const headers = { authorization: `Bearer ${token}`, accept: "application/vnd.github+json", "user-agent": "loonars-security-agent" };
    try {
      const wf = await (await fetch(url, { headers, signal: AbortSignal.timeout(10_000) })).json();
      if (wf.state && wf.state !== "active") {
        findings.add("info", "Workflow terjadwal", `${repo.name}: workflow \`${file}\` berstatus ${wf.state}`, "Jadwalnya tidak berjalan");
        continue;
      }
      const runs = await (
        await fetch(`${url}/runs?per_page=3&event=schedule`, { headers, signal: AbortSignal.timeout(10_000) })
      ).json();
      const last = runs.workflow_runs?.[0];
      if (last?.conclusion === "failure") {
        findings.add("medium", "Workflow terjadwal", `${repo.name}: run terjadwal terakhir \`${file}\` GAGAL`, `${last.created_at} — ${last.html_url}`);
      }
    } catch (e) {
      findings.skip("Workflow terjadwal", `${repo.name}/${file}: ${e.message}`);
    }
  }
}

// ---------- Kebocoran rahasia ----------

const SECRET_PATTERNS = [
  ["Private key", /-----BEGIN (?:RSA |EC |OPENSSH |DSA |PGP )?PRIVATE KEY-----/],
  ["GitHub token", /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{36}\b|\bgithub_pat_[A-Za-z0-9_]{60,}\b/],
  ["Stripe live key", /\b[sr]k_live_[A-Za-z0-9]{20,}\b/],
  ["AWS access key", /\bAKIA[0-9A-Z]{16}\b/],
  ["Slack token", /\bxox[abpr]-[A-Za-z0-9-]{10,}\b/],
  ["Google API key", /\bAIza[0-9A-Za-z_-]{35}\b/],
  ["Anthropic/OpenAI key", /\bsk-(?:ant-|proj-)[A-Za-z0-9_-]{20,}\b/],
  ["Supabase secret key", /\bsb_secret_[A-Za-z0-9_-]{20,}\b/],
];
const JWT = /\beyJ[A-Za-z0-9_-]{10,}\.(eyJ[A-Za-z0-9_-]{10,})\.[A-Za-z0-9_-]{10,}\b/g;
const SKIP_FILE = /(^|\/)(node_modules|\.next|dist|build)\/|package-lock\.json$|pnpm-lock\.yaml$|yarn\.lock$|\.(png|jpe?g|gif|webp|ico|pdf|zip|gz|woff2?|ttf|mp4|mp3|apk|aab|jar|keystore)$/i;

function trackedFiles(repoPath) {
  try {
    return execFileSync("git", ["-C", repoPath, "ls-files", "-z"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 })
      .split("\0")
      .filter(Boolean);
  } catch {
    return [];
  }
}

export function scanSecrets(repo, findings) {
  const hits = [];
  for (const rel of trackedFiles(repo.path)) {
    if (SKIP_FILE.test(rel)) continue;
    const abs = join(repo.path, rel);
    let text;
    try {
      if (statSync(abs).size > 1_000_000) continue;
      text = readFileSync(abs, "utf8");
    } catch {
      continue;
    }
    for (const [kind, re] of SECRET_PATTERNS) if (re.test(text)) hits.push(`${kind} di \`${rel}\``);
    for (const m of text.matchAll(JWT)) {
      try {
        const payload = JSON.parse(Buffer.from(m[1], "base64url").toString("utf8"));
        // Anon key memang publik; yang berbahaya service_role (melewati RLS).
        if (payload.role === "service_role") hits.push(`Supabase service_role key di \`${rel}\``);
      } catch {
        /* bukan JWT valid */
      }
    }
  }
  for (const h of [...new Set(hits)]) {
    findings.add("critical", "Kebocoran rahasia", `${repo.name}: ${h}`, "Segera ganti (rotate) kunci ini, lalu hapus dari repo. Menghapus file saja tidak cukup karena tetap ada di riwayat git.");
  }
}

// ---------- Audit dependensi (mingguan) ----------

export function auditDependencies(repo, findings) {
  if (!existsSync(join(repo.path, "package-lock.json"))) return;
  let out;
  try {
    // --package-lock-only: tidak memasang apa pun, hanya mencocokkan lockfile ke database advisory.
    out = execFileSync("npm", ["audit", "--omit=dev", "--package-lock-only", "--json"], {
      cwd: repo.path,
      encoding: "utf8",
      timeout: 120_000,
      maxBuffer: 32 * 1024 * 1024,
      stdio: ["ignore", "pipe", "ignore"],
    });
  } catch (e) {
    out = e.stdout; // npm audit keluar dengan kode ≠ 0 bila ada temuan
  }
  let v;
  try {
    v = JSON.parse(out).metadata?.vulnerabilities;
  } catch {
    findings.skip("Dependensi", `${repo.name}: hasil npm audit tidak terbaca`);
    return;
  }
  if (!v) return;
  if (v.critical > 0) {
    findings.add("high", "Dependensi", `${repo.name}: ${v.critical} celah KRITIS di dependensi produksi`, `Jalankan \`npm audit --omit=dev\` di repo ${repo.name}`);
  }
  if (v.high > 0) {
    findings.add("medium", "Dependensi", `${repo.name}: ${v.high} celah tingkat tinggi di dependensi produksi`, `Jalankan \`npm audit --omit=dev\` di repo ${repo.name}`);
  }
}
