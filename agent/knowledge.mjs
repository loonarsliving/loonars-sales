#!/usr/bin/env node
// Perbarui knowledge/generated/ dari checkout repo (+ snapshot DB bila ada).
// Pemakaian: node agent/knowledge.mjs   (AGENT_WORKDIR = folder berisi repos/)

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { buildInventory, cronsForRepo, inventoryToMarkdown } from "./lib/inventory.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const config = JSON.parse(readFileSync(join(here, "config.json"), "utf8"));
const root = resolve(process.env.AGENT_WORKDIR ?? process.cwd());
const outDir = join(here, "..", "knowledge", "generated");
mkdirSync(outDir, { recursive: true });

const generatedAt = new Date().toISOString().slice(0, 10);

// Snapshot DB opsional — tanpa itu, daftar cron diambil dari file migrasi.
const snapshots = [];
for (const db of config.databases) {
  const url = process.env[db.secretEnv];
  if (!url) continue;
  try {
    const { fetchSnapshot } = await import("./lib/db.mjs");
    snapshots.push({ db, snap: (await fetchSnapshot(url)).snapshot });
  } catch (e) {
    console.error(`DB ${db.name}: ${e.message}`);
  }
}
const allDbs = snapshots.length === config.databases.length;

const index = [];
for (const r of config.repos) {
  const repo = { ...r, path: join(root, r.path) };
  if (!existsSync(join(repo.path, "package.json"))) {
    console.error(`lewati ${r.name}: tidak ter-checkout`);
    continue;
  }
  const inv = buildInventory(repo);
  const crons = allDbs ? cronsForRepo(r.name, snapshots, config) : null;
  writeFileSync(join(outDir, `${r.name}.md`), inventoryToMarkdown(inv, crons, generatedAt));
  index.push(`| [${r.name}](${r.name}.md) | \`${inv.head}\` | ${inv.pages.length} | ${inv.apis.length} | ${inv.vercelCrons.length} | ${crons ? crons.filter((c) => c.active).length : "?"} | ${inv.migrations.length} |`);
  console.log(`✓ ${r.name}`);
}

writeFileSync(
  join(outDir, "README.md"),
  [
    "# Inventaris otomatis",
    "",
    `Dibuat Security Agent dari kode tiap repo (terakhir: ${generatedAt}). Jangan diedit manual.`,
    "",
    "| Repo | Commit | Halaman | API | Cron Vercel | pg_cron aktif | Migrasi |",
    "|---|---|---|---|---|---|---|",
    ...index,
    "",
    allDbs ? "" : "_Kolom pg_cron `?` = akses DB agent belum aktif; daftar cron diambil dari file migrasi._",
    "",
  ].join("\n"),
);
