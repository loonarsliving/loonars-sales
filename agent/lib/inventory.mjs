// Inventaris fakta per repo, diambil LANGSUNG dari kode (bukan dari dokumen
// atau ingatan): rute, API, cron, migrasi, env var, integrasi luar, dokumen.
// Dipakai untuk knowledge/generated/<repo>.md.

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { execFileSync } from "node:child_process";

const SOURCE_EXT = /\.(ts|tsx|js|jsx|mjs|cjs)$/;
const IGNORE_DIR = new Set(["node_modules", ".next", ".git", "dist", "build", "android", "ios", "public", ".vercel", "coverage"]);

function walk(dir, out = []) {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const e of entries) {
    if (e.isDirectory()) {
      if (!IGNORE_DIR.has(e.name)) walk(join(dir, e.name), out);
    } else out.push(join(dir, e.name));
  }
  return out;
}

const read = (p) => {
  try {
    return readFileSync(p, "utf8");
  } catch {
    return "";
  }
};

function git(repoPath, args) {
  try {
    return execFileSync("git", ["-C", repoPath, ...args], { encoding: "utf8" }).trim();
  } catch {
    return "";
  }
}

/** /app/(grup)/admin/[id]/page.tsx → /admin/[id] */
function toUrl(appRoot, file) {
  const rel = relative(appRoot, file).split(sep).slice(0, -1);
  const segs = rel.filter((s) => !/^\(.+\)$/.test(s) && !s.startsWith("@"));
  return "/" + segs.join("/");
}

export function buildInventory(repo) {
  const root = repo.path;
  const appRoot = join(root, repo.appDir);
  const files = walk(root);
  const rel = (f) => relative(root, f).split(sep).join("/");

  const pkg = (() => {
    try {
      return JSON.parse(read(join(root, "package.json")));
    } catch {
      return {};
    }
  })();
  const deps = { ...(pkg.dependencies ?? {}) };
  const KEY_DEPS = ["next", "react", "@supabase/supabase-js", "@supabase/ssr", "zod", "tailwindcss", "@capacitor/core", "@google/genai", "@anthropic-ai/sdk", "openai", "jspdf", "pg"];

  const appFiles = files.filter((f) => f.startsWith(appRoot + sep));
  const pages = appFiles.filter((f) => /\/page\.(tsx|ts|jsx|js)$/.test(f)).map((f) => toUrl(appRoot, f)).sort();
  const apis = appFiles.filter((f) => /\/route\.(ts|js|mjs|tsx)$/.test(f)).map((f) => toUrl(appRoot, f)).sort();

  const vercel = (() => {
    try {
      return JSON.parse(read(join(root, "vercel.json")));
    } catch {
      return {};
    }
  })();

  const wfDir = join(root, ".github", "workflows");
  const workflows = existsSync(wfDir)
    ? readdirSync(wfDir)
        .filter((f) => /\.ya?ml$/.test(f))
        .map((f) => {
          const t = read(join(wfDir, f));
          const crons = [...t.matchAll(/^\s*-\s*cron\s*:\s*["']?([^"'\n]+)["']?/gm)].map((m) => m[1].trim());
          const name = t.match(/^name\s*:\s*["']?([^"'\n]+)/m)?.[1]?.trim() ?? f;
          return { file: f, name, crons };
        })
    : [];

  const migDir = join(root, "supabase", "migrations");
  const migrations = existsSync(migDir) ? readdirSync(migDir).filter((f) => f.endsWith(".sql")).sort() : [];
  const migCronNames = new Set();
  for (const m of migrations) {
    for (const x of read(join(migDir, m)).matchAll(/cron\.schedule\s*\(\s*'([^']+)'/g)) migCronNames.add(x[1]);
  }

  const fnDir = join(root, "supabase", "functions");
  const edgeFunctions = existsSync(fnDir)
    ? readdirSync(fnDir, { withFileTypes: true }).filter((d) => d.isDirectory() && !d.name.startsWith("_")).map((d) => d.name).sort()
    : [];

  const src = files.filter((f) => SOURCE_EXT.test(f) && !/\.(test|spec)\./.test(f) && !rel(f).startsWith("tests/") && !rel(f).startsWith("scripts/"));
  const envVars = new Set();
  const hosts = new Set();
  for (const f of src) {
    const t = read(f);
    for (const m of t.matchAll(/process\.env\.([A-Z][A-Z0-9_]+)/g)) envVars.add(m[1]);
    for (const m of t.matchAll(/process\.env\[["']([A-Z][A-Z0-9_]+)["']\]/g)) envVars.add(m[1]);
    for (const m of t.matchAll(/Deno\.env\.get\(\s*["']([A-Z][A-Z0-9_]+)["']/g)) envVars.add(m[1]);
    for (const m of t.matchAll(/https:\/\/([a-z0-9-]+(?:\.[a-z0-9-]+)+)/gi)) hosts.add(m[1].toLowerCase());
  }
  const NOISE = /(^|\.)(w3\.org|schema\.org|example\.com|localhost|github\.com|githubusercontent\.com|fonts\.googleapis\.com|fonts\.gstatic\.com|nextjs\.org|react\.dev|vercel\.com|tailwindcss\.com|npmjs\.com|supabase\.com|mozilla\.org|wikipedia\.org)$/;

  const tests = files.filter((f) => /\.(test|spec)\.(ts|tsx|js|mjs)$/.test(f)).length;
  const docs = files
    .filter((f) => /\.md$/i.test(f) && (rel(f).startsWith("docs/") || !rel(f).includes("/")))
    .map((f) => ({ path: rel(f), lines: read(f).split("\n").length }))
    .sort((a, b) => a.path.localeCompare(b.path));

  return {
    name: repo.name,
    head: git(root, ["log", "-1", "--format=%h %cs %s"]),
    productionBranch: repo.productionBranch ?? "UNKNOWN",
    hosts: repo.hosts ?? [],
    packageName: pkg.name ?? null,
    scripts: Object.keys(pkg.scripts ?? {}),
    keyDeps: KEY_DEPS.filter((d) => deps[d]).map((d) => `${d}@${deps[d]}`),
    depCount: Object.keys(deps).length,
    pages,
    apis,
    vercelCrons: vercel.crons ?? [],
    workflows,
    migrations,
    migCronNames: [...migCronNames].sort(),
    edgeFunctions,
    envVars: [...envVars].sort(),
    externalHosts: [...hosts].filter((h) => !NOISE.test(h)).sort(),
    tests,
    docs,
  };
}

function groupByTop(paths) {
  const g = {};
  for (const p of paths) {
    const top = p.split("/")[1] || "(root)";
    (g[top] ??= []).push(p);
  }
  return g;
}

/** Cron pg_cron di database yang kemungkinan milik repo ini (dari pola perintahnya). */
export function cronsForRepo(repoName, snapshots, config) {
  const owners = Object.entries(config.cronOwnership ?? {}).filter(([k]) => !k.startsWith("_"));
  const out = [];
  for (const { db, snap } of snapshots) {
    for (const j of snap.cron_jobs ?? []) {
      const cmd = j.command ?? "";
      const hit = owners.find(([, pats]) => pats.some((p) => new RegExp(p, "i").test(cmd) || new RegExp(p, "i").test(j.jobname)));
      const owner = hit?.[0] ?? db.defaultCronOwner;
      if (owner === repoName) out.push({ db: db.name, ...j });
    }
  }
  return out;
}

export function inventoryToMarkdown(inv, crons, generatedAt) {
  const L = [];
  const list = (arr) => (arr.length ? arr.map((x) => `\`${x}\``).join(", ") : "_(tidak ada)_");
  L.push(`# Inventaris otomatis — ${inv.name}`);
  L.push("");
  L.push(`> Dibuat otomatis oleh Security Agent dari kode repo pada ${generatedAt} (commit \`${inv.head}\`). **Jangan diedit manual** — perubahan akan tertimpa. Penjelasan manusia ada di \`knowledge/sistem/\`.`);
  L.push("");
  L.push("| | |");
  L.push("|---|---|");
  L.push(`| Branch produksi | \`${inv.productionBranch}\` |`);
  L.push(`| Domain | ${list(inv.hosts)} |`);
  L.push(`| Paket | \`${inv.packageName ?? "-"}\` · ${inv.depCount} dependensi produksi |`);
  L.push(`| Versi kunci | ${list(inv.keyDeps)} |`);
  L.push(`| Script npm | ${list(inv.scripts)} |`);
  L.push(`| File tes | ${inv.tests} |`);
  L.push(`| Migrasi SQL | ${inv.migrations.length}${inv.migrations.length ? ` (terakhir: \`${inv.migrations.at(-1)}\`)` : ""} |`);
  L.push(`| Edge Function di repo | ${list(inv.edgeFunctions)} |`);
  L.push("");

  L.push(`## Halaman (${inv.pages.length})`);
  L.push("");
  const pg = groupByTop(inv.pages);
  for (const [top, arr] of Object.entries(pg)) L.push(`- **/${top === "(root)" ? "" : top}** (${arr.length}): ${arr.slice(0, 40).map((p) => `\`${p}\``).join(", ")}${arr.length > 40 ? ", …" : ""}`);
  L.push("");

  L.push(`## API route (${inv.apis.length})`);
  L.push("");
  const ap = groupByTop(inv.apis.map((p) => p.replace(/^\/api/, "") || "/"));
  for (const [top, arr] of Object.entries(ap)) L.push(`- **/api/${top === "(root)" ? "" : top}** (${arr.length}): ${arr.slice(0, 60).map((p) => `\`/api${p}\``).join(", ")}${arr.length > 60 ? ", …" : ""}`);
  L.push("");

  L.push("## Cron & jadwal");
  L.push("");
  L.push(`**Vercel Cron** (vercel.json): ${inv.vercelCrons.length ? "" : "_(tidak ada)_"}`);
  for (const c of inv.vercelCrons) L.push(`- \`${c.schedule}\` UTC → \`${c.path}\``);
  L.push("");
  const sched = inv.workflows.filter((w) => w.crons.length);
  L.push(`**GitHub Actions terjadwal**: ${sched.length ? "" : "_(tidak ada)_"}`);
  for (const w of sched) L.push(`- \`${w.file}\` (${w.name}): ${w.crons.map((c) => `\`${c}\``).join(", ")}`);
  L.push("");
  if (crons) {
    const active = crons.filter((c) => c.active);
    L.push(`**pg_cron di database** yang terkait repo ini (${active.length} aktif, ${crons.length - active.length} nonaktif):`);
    L.push("");
    if (crons.length) {
      L.push("| Job | Jadwal (UTC) | Aktif | Terakhir jalan | Gagal 24j |");
      L.push("|---|---|---|---|---|");
      for (const c of crons) L.push(`| \`${c.jobname}\` | \`${c.schedule}\` | ${c.active ? "ya" : "**tidak**"} | ${c.last_run ? String(c.last_run).slice(0, 16).replace("T", " ") : "-"} | ${c.fails_24h ?? 0} |`);
    }
  } else {
    L.push(`**pg_cron** (dari file migrasi, status live tidak terbaca karena akses DB agent belum aktif): ${list(inv.migCronNames)}`);
  }
  L.push("");

  L.push(`## Environment variable yang dibaca kode (${inv.envVars.length}) — nama saja, tanpa nilai`);
  L.push("");
  L.push(list(inv.envVars));
  L.push("");
  L.push(`## Layanan luar yang dihubungi (${inv.externalHosts.length})`);
  L.push("");
  L.push(list(inv.externalHosts));
  L.push("");
  L.push(`## Workflow CI/CD (${inv.workflows.length})`);
  L.push("");
  L.push(list(inv.workflows.map((w) => w.file)));
  L.push("");
  L.push(`## Dokumen di repo (${inv.docs.length})`);
  L.push("");
  for (const d of inv.docs) L.push(`- \`${d.path}\` (${d.lines} baris)`);
  L.push("");
  return L.join("\n");
}
