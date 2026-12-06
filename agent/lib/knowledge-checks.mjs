// Tandai kartu pengetahuan yang mungkin usang: bandingkan commit yang terakhir
// diverifikasi dengan branch produksi lewat GitHub compare API (1 request/repo).

import { readFileSync } from "node:fs";
import { join } from "node:path";

export async function checkKnowledgeFreshness(knowledgeDir, config, token, findings) {
  let sources;
  try {
    sources = JSON.parse(readFileSync(join(knowledgeDir, "sources.json"), "utf8"));
  } catch {
    findings.skip("Pengetahuan", "knowledge/sources.json tidak ada");
    return;
  }
  if (!token) {
    findings.skip("Pengetahuan", "AGENT_REPO_TOKEN belum di-set, kesegaran pengetahuan tidak dicek");
    return;
  }
  const headers = { authorization: `Bearer ${token}`, accept: "application/vnd.github+json", "user-agent": "loonars-security-agent" };
  for (const repo of config.repos) {
    const src = sources.repos?.[repo.name];
    if (!src) {
      findings.add("low", "Pengetahuan", `${repo.name}: belum ada kartu pengetahuan`, "Tambahkan ke knowledge/sistem/ dan knowledge/sources.json");
      continue;
    }
    const url = `https://api.github.com/repos/${config.owner}/${repo.name}/compare/${src.verifiedCommit}...${encodeURIComponent(repo.productionBranch)}`;
    try {
      const res = await fetch(url, { headers, signal: AbortSignal.timeout(15_000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const cmp = await res.json();
      const changed = (cmp.files ?? []).map((f) => f.filename).filter((f) => sources.watchPaths.some((w) => f === w || f.startsWith(w)));
      if (cmp.ahead_by > 0 && changed.length) {
        const sev = changed.length >= 10 || cmp.ahead_by >= 30 ? "medium" : "low";
        findings.add(
          sev,
          "Pengetahuan",
          `${repo.name}: ${cmp.ahead_by} commit sejak kartu ${src.card} diverifikasi (${src.verifiedAt})`,
          `${changed.length} file penting berubah, mis. ${changed.slice(0, 4).join(", ")}${changed.length > 4 ? ", …" : ""}`,
        );
      }
    } catch (e) {
      findings.skip("Pengetahuan", `${repo.name}: ${e.message}`);
    }
  }
}
