import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";

import { parseCron, previousFire } from "../lib/cron-expr.mjs";
import { Findings, toMarkdown } from "../lib/report.mjs";
import { analyzeCronHealth, analyzeCronTargets, analyzeHttp, analyzeSecurity, suspectJobs } from "../lib/db-checks.mjs";
import { routeExists, scanSecrets } from "../lib/repo-checks.mjs";

const cfg = { limits: { cronLookbackDays: 6, cronGraceMinutes: 15 }, cronHelpers: { automation_post: { repo: "Mkhsistem" }, villa_cron_post: { repo: "villa", sourceFile: "supabase/functions/villa-api/index.ts" } }, edgeFunctionSources: { "villa-api": { repo: "villa", sourceFile: "supabase/functions/villa-api/index.ts" } } };
const db = { name: "test-db" };

test("parseCron: daftar, rentang, langkah, hari 7 = Minggu", () => {
  const m = parseCron("3,13 */2 * * 1-5");
  assert.equal(m(new Date("2026-12-07T04:13:00Z")), true); // Senin
  assert.equal(m(new Date("2026-12-06T04:13:00Z")), false); // Minggu
  assert.equal(m(new Date("2026-12-07T05:13:00Z")), false); // jam ganjil
  assert.equal(parseCron("0 0 * * 7")(new Date("2026-12-06T00:00:00Z")), true);
  assert.equal(parseCron("30 seconds"), null);
  assert.equal(parseCron("61 * * * *"), null);
});

test("parseCron: tanggal & hari dibatasi → cukup salah satu (aturan cron standar)", () => {
  const m = parseCron("0 1 25 * 0");
  assert.equal(m(new Date("2026-12-25T01:00:00Z")), true); // tgl 25 (Jumat)
  assert.equal(m(new Date("2026-12-06T01:00:00Z")), true); // Minggu
  assert.equal(m(new Date("2026-12-07T01:00:00Z")), false);
});

test("previousFire: per 5 menit, harian, dan bulanan di luar jendela", () => {
  const now = new Date("2026-12-06T10:07:30Z");
  assert.equal(previousFire("*/5 * * * *", now, 6).toISOString(), "2026-12-06T10:05:00.000Z");
  assert.equal(previousFire("0 23 * * *", now, 6).toISOString(), "2026-12-05T23:00:00.000Z");
  assert.equal(previousFire("0 1 1 * *", now, 6).toISOString(), "2026-12-01T01:00:00.000Z");
  assert.equal(previousFire("0 4 24 11 *", now, 6), null);
});

test("analyzeCronHealth: macet, gagal, sehat, nonaktif", () => {
  const f = new Findings();
  const now = new Date("2026-12-06T10:30:00Z");
  const snap = {
    cron_jobs: [
      { jobname: "sehat", schedule: "*/5 * * * *", active: true, last_run: "2026-12-06T10:15:00Z", last_status: "succeeded", fails_24h: 0 },
      { jobname: "macet", schedule: "*/5 * * * *", active: true, last_run: "2026-12-05T10:00:00Z", last_status: "succeeded", fails_24h: 0 },
      { jobname: "gagal", schedule: "0 * * * *", active: true, last_run: "2026-12-06T10:00:00Z", last_status: "failed", fails_24h: 5, last_fail_msg: "boom" },
      { jobname: "mati", schedule: "0 * * * *", active: false, last_run: null, fails_24h: 0 },
      { jobname: "bulanan-baru", schedule: "0 0 1 * *", active: true, last_run: null, fails_24h: 0 },
    ],
  };
  const { inactive } = analyzeCronHealth(db, snap, cfg, f, now);
  const titles = f.items.map((i) => `${i.severity}:${i.title}`);
  assert.ok(titles.some((t) => t.startsWith("high:") && t.includes("`macet` tidak berjalan")));
  assert.ok(titles.some((t) => t.startsWith("critical:") && t.includes("`gagal` gagal 5×")));
  assert.ok(!titles.some((t) => t.includes("`sehat`")));
  assert.ok(!titles.some((t) => t.includes("`mati`")));
  assert.deepEqual(inactive.map((j) => j.jobname), ["mati"]);
  // salary-monthly-drafts (jobid 141) dibuat setelah 1 Des → belum pernah jalan & itu wajar:
  // Mis. salary-monthly-drafts: dibuat sesudah 1 Des → belum pernah jalan, itu wajar → hanya RENDAH.
  assert.ok(titles.some((t) => t.startsWith("low:") && t.includes("`bulanan-baru` belum pernah")));
});

test("analyzeHttp & analyzeSecurity", () => {
  const f = new Findings();
  analyzeHttp(db, { http_24h: [{ status: "200", count: 545 }, { status: "502", count: 36 }, { status: "timeout/error", count: 4 }] }, f);
  analyzeSecurity({ ...db, loginFailAlertPerIpPerHour: 20 }, { tables_without_rls: ["bocor"], login_failures: { failed_24h: 3, max_failed_from_one_ip_1h: 25 } }, f);
  const t = f.items.map((i) => `${i.severity}:${i.title}`);
  assert.ok(t.includes("high:test-db: 40 dari 585 panggilan HTTP dari cron/trigger gagal (24 jam)"));
  assert.ok(t.some((x) => x.startsWith("high:") && x.includes("public.bocor")));
  assert.ok(t.some((x) => x.includes("25 login gagal dari satu IP")));
});

test("routeExists: route group, segmen dinamis, catch-all", () => {
  const dir = mkdtempSync(join(tmpdir(), "sa-"));
  const mk = (p) => {
    mkdirSync(join(dir, "app", p), { recursive: true });
    writeFileSync(join(dir, "app", p, "route.ts"), "");
  };
  mk("api/cron/a");
  mk("(admin)/api/b");
  mk("api/item/[id]");
  mk("api/files/[...rest]");
  const repo = { path: dir, appDir: "app" };
  assert.equal(routeExists(repo, "/api/cron/a"), true);
  assert.equal(routeExists(repo, "/api/cron/a?x=1"), true);
  assert.equal(routeExists(repo, "/api/b"), true);
  assert.equal(routeExists(repo, "/api/item/123"), true);
  assert.equal(routeExists(repo, "/api/files/x/y/z"), true);
  assert.equal(routeExists(repo, "/api/cron/hilang"), false);
});

test("scanSecrets: service_role tertangkap, anon key diabaikan", () => {
  const dir = mkdtempSync(join(tmpdir(), "sa-"));
  const jwt = (role) => `eyJhbGciOiJIUzI1NiJ9.${Buffer.from(JSON.stringify({ role, ref: "x" })).toString("base64url")}.c2lnbmF0dXJlc2lnbmF0dXJl`;
  writeFileSync(join(dir, "a.ts"), `const anon = "${jwt("anon")}";`);
  writeFileSync(join(dir, "b.ts"), `const svc = "${jwt("service_role")}";`);
  execFileSync("git", ["init", "-q", dir]);
  execFileSync("git", ["-C", dir, "add", "."]);
  const f = new Findings();
  scanSecrets({ name: "r", path: dir }, f);
  assert.equal(f.items.length, 1);
  assert.match(f.items[0].title, /service_role key di `b\.ts`/);
});

test("laporan disensor bila repo publik", () => {
  const f = new Findings();
  f.add("high", "Keamanan data", "rahasia", "detail rahasia");
  const md = toMarkdown(f, { mode: "quick", startedAt: new Date(), redact: true });
  assert.ok(!md.includes("detail rahasia"));
  assert.ok(md.includes("TINGGI"));
});

// Kasus nyata: target cron yang ada di database produksi per 2026-12-06,
// dicek terhadap checkout repo di mesin ini (dilewati bila repo tidak ada).
test("analyzeCronTargets terhadap repo asli (bila tersedia)", { skip: !process.env.REAL_REPOS_ROOT }, () => {
  const root = process.env.REAL_REPOS_ROOT;
  const repos = [
    { name: "Mkhsistem", path: join(root, "Mkhsistem"), appDir: "app", hosts: ["mkh.haluoleo.id"], available: true },
    { name: "villa", path: join(root, "villa"), appDir: "src/app", hosts: ["living.haluoleo.id"], available: true },
  ];
  const paths = [
    "/api/markom/refresh-ad-campaign-spend", "/api/ai/lead-pending-question-timeout", "/api/brain/monthly",
    "/api/brain/research", "/api/brain/weekly", "/api/hospitality/retention", "/api/hospitality/reports/dispatch",
    "/api/markom/check-ads-balance", "/api/villa-payroll/dispatch", "/api/social/capture-snapshots",
    "/api/ai/voice-bridge/daily-digest",
  ];
  const urls = ["ai-dynamic-pricing-el", "pengumuman-tamu-el", "sync-cloudbeds-el", "sync-cloudbeds-reservations"];
  const snap = {
    public_functions: ["automation_post", "villa_cron_post"],
    cron_jobs: [
      ...paths.map((p) => ({ jobname: p, active: true, command: `select public.automation_post('${p}', '{}'::jsonb, 30000);` })),
      ...urls.map((u) => ({ jobname: u, active: true, command: `select net.http_get( url := 'https://living.haluoleo.id/api/cron/${u}', headers := '{}')` })),
      ...["check-payment-email", "amenities-malam", "auto-checkout", "cleaning-calls", "expire-pending-bookings", "info-malam", "promo-low-season"].map((p) => ({ jobname: p, active: true, command: `select public.villa_cron_post('/cron/${p}', 60000);` })),
      { jobname: "push", active: true, command: "select net.http_post( url := 'https://svcmybsziaelwwdrnzcv.supabase.co/functions/v1/villa-api/bridge/push-unsynced-bookings', body := '{}')" },
      { jobname: "palsu", active: true, command: "select public.villa_cron_post('/cron/sudah-dihapus');" },
    ],
  };
  const f = new Findings();
  analyzeCronTargets(db, snap, cfg, repos, f);
  // Semua target cron produksi ditemukan; hanya target palsu yang tertangkap.
  assert.deepEqual(f.items.map((i) => i.title), ["test-db: cron `palsu` memanggil `/cron/sudah-dihapus` yang tidak ditemukan di villa/supabase/functions/villa-api/index.ts"]);
});


test("analyzeHttp melacak cron pengirim error dari pola menit (kasus nyata 2026-12-06)", () => {
  const jobs = [
    { jobname: "villa-sync-cloudbeds-el", schedule: "2,12,22,32,42,52 * * * *", active: true, command: "select net.http_get( url := 'https://living.haluoleo.id/api/cron/sync-cloudbeds-el')" },
    { jobname: "villa-sync-cloudbeds-reservations", schedule: "*/10 * * * *", active: true, command: "select net.http_get( url := 'https://living.haluoleo.id/api/cron/sync-cloudbeds-reservations')" },
    { jobname: "ai-job-dispatch-pending", schedule: "*/1 * * * *", active: true, command: "select public.ai_job_dispatch_pending();" },
  ];
  assert.deepEqual(suspectJobs(jobs, [2, 12, 22, 32, 42, 52], [4, 5, 10]), ["villa-sync-cloudbeds-el"]);
  const f = new Findings();
  analyzeHttp(db, {
    cron_jobs: jobs,
    http_24h: [{ status: "200", count: 545 }, { status: "502", count: 36 }],
    http_errors: [{ status: "502", n: 36, minutes: [2, 12, 22, 32, 42, 52], hours: [4, 5, 6, 7, 8, 9, 10], sample: '{"error":"Cloudbeds menolak semua kunci Excellent Living","status":401}' }],
  }, f);
  assert.equal(f.items.length, 1);
  assert.match(f.items[0].title, /36× HTTP 502 .* cron `villa-sync-cloudbeds-el`/);
  assert.match(f.items[0].detail, /menolak semua kunci/);
});
