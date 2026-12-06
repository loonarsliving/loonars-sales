// Kumpulan temuan + format laporan Markdown.

export const SEVERITY = {
  critical: { rank: 4, label: "🔴 KRITIS" },
  high: { rank: 3, label: "🟠 TINGGI" },
  medium: { rank: 2, label: "🟡 SEDANG" },
  low: { rank: 1, label: "🔵 RENDAH" },
  info: { rank: 0, label: "⚪ INFO" },
};

export class Findings {
  constructor() {
    this.items = [];
    this.skipped = [];
  }

  add(severity, area, title, detail = "") {
    if (!SEVERITY[severity]) throw new Error(`severity tidak dikenal: ${severity}`);
    this.items.push({ severity, area, title, detail });
  }

  skip(area, reason) {
    this.skipped.push({ area, reason });
  }

  sorted() {
    return [...this.items].sort(
      (a, b) => SEVERITY[b.severity].rank - SEVERITY[a.severity].rank || a.area.localeCompare(b.area),
    );
  }

  count(severity) {
    return this.items.filter((f) => f.severity === severity).length;
  }

  worst() {
    return this.sorted()[0]?.severity ?? "ok";
  }

  /** Sidik jari temuan penting (≥ sedang) untuk mendeteksi perubahan antar-run. */
  fingerprint() {
    return this.sorted()
      .filter((f) => SEVERITY[f.severity].rank >= SEVERITY.medium.rank)
      .map((f) => `${f.severity}|${f.area}|${f.title}`)
      .join("\n");
  }
}

const RUNBOOK = {
  Uptime: "uptime",
  Cron: "cron",
  "Cron mati": "cron-mati",
  "Cron → target hilang": "cron-target-hilang",
  "Cron Vercel": "cron-vercel",
  "Cron yatim": "cron-yatim",
  "API error": "api-error",
  "Keamanan data": "keamanan-data",
  Login: "login",
  "Kebocoran rahasia": "kebocoran-rahasia",
  Dependensi: "dependensi",
  "Workflow terjadwal": "workflow",
  Database: "database",
  Pengetahuan: "pengetahuan-usang",
  Agent: "agent",
};

export function runbookLink(area) {
  const anchor = RUNBOOK[area] ?? "";
  const base =
    process.env.GITHUB_SERVER_URL && process.env.GITHUB_REPOSITORY
      ? `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/blob/main/knowledge/RUNBOOK.md`
      : "knowledge/RUNBOOK.md";
  return `[cara benahi](${base}${anchor ? `#${anchor}` : ""})`;
}

const esc = (s) => String(s).replace(/\|/g, "\\|").replace(/\r?\n/g, " ");

export function toMarkdown(findings, { mode, startedAt, redact }) {
  const lines = [];
  const counts = Object.keys(SEVERITY)
    .map((s) => `${SEVERITY[s].label}: ${findings.count(s)}`)
    .join(" · ");
  lines.push(`## 🛡️ Security Agent — mode \`${mode}\``);
  lines.push("");
  lines.push(`Waktu: ${startedAt.toISOString()} (UTC)  `);
  lines.push(counts);
  lines.push("");

  if (redact) {
    lines.push(
      "> ⚠️ Repo ini **publik**, jadi detail temuan disembunyikan agar tidak terbaca orang luar. " +
        "Jadikan repo private (Settings → General → Danger Zone → Change visibility) supaya laporan lengkap muncul.",
    );
    return lines.join("\n");
  }

  if (findings.items.length === 0) {
    lines.push("✅ Tidak ada temuan.");
  } else {
    lines.push("| Tingkat | Area | Temuan | Detail | Tindakan |");
    lines.push("|---|---|---|---|---|");
    for (const f of findings.sorted()) {
      lines.push(`| ${SEVERITY[f.severity].label} | ${esc(f.area)} | ${esc(f.title)} | ${esc(f.detail)} | ${runbookLink(f.area)} |`);
    }
  }

  if (findings.skipped.length) {
    lines.push("");
    lines.push("<details><summary>Pemeriksaan yang dilewati</summary>");
    lines.push("");
    for (const s of findings.skipped) lines.push(`- **${esc(s.area)}**: ${esc(s.reason)}`);
    lines.push("");
    lines.push("</details>");
  }

  lines.push("");
  lines.push(
    "_Agent ini hanya membaca & melapor. Ia tidak pernah mematikan cron, mengubah data, atau deploy — keputusan tetap di tangan owner._",
  );
  return lines.join("\n");
}
