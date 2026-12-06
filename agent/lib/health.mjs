// Cek uptime ringan: GET berurutan (tidak paralel), timeout & retry terbatas.

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function probe(url, timeoutMs) {
  const started = Date.now();
  const res = await fetch(url, {
    method: "GET",
    redirect: "follow",
    headers: { "user-agent": "loonars-security-agent/1.0 (+uptime check)" },
    signal: AbortSignal.timeout(timeoutMs),
  });
  // Baca maksimal ~64 KB lalu berhenti, supaya tidak mengunduh halaman besar.
  let body = "";
  if (res.body) {
    const reader = res.body.getReader();
    const dec = new TextDecoder();
    while (body.length < 65_536) {
      const { done, value } = await reader.read();
      if (done) break;
      body += dec.decode(value, { stream: true });
    }
    await reader.cancel().catch(() => {});
  }
  return { status: res.status, ms: Date.now() - started, body };
}

export async function runHealthChecks(config, findings, budget) {
  const { httpTimeoutMs, httpRetries, httpRetryDelayMs, httpSlowMs } = config.limits;
  for (const check of config.healthChecks) {
    let result = null;
    let error = null;
    for (let attempt = 0; attempt <= httpRetries; attempt++) {
      if (!budget.take()) {
        findings.skip("Uptime", `batas ${config.limits.maxHttpRequestsPerRun} request per run tercapai`);
        return;
      }
      try {
        result = await probe(check.url, httpTimeoutMs);
        error = null;
        if (result.status < 500) break;
      } catch (e) {
        error = e?.name === "TimeoutError" ? `timeout ${httpTimeoutMs} ms` : `${e?.message ?? e}${e?.cause?.code ? ` (${e.cause.code})` : ""}`;
      }
      if (attempt < httpRetries) await sleep(httpRetryDelayMs);
    }

    if (error) {
      findings.add("critical", "Uptime", `${check.name} tidak bisa diakses`, error);
      continue;
    }
    if (result.status >= 500) {
      findings.add("critical", "Uptime", `${check.name} error HTTP ${result.status}`, check.url);
      continue;
    }
    if (result.status >= 400) {
      findings.add("high", "Uptime", `${check.name} membalas HTTP ${result.status}`, check.url);
      continue;
    }
    if (check.expectJson) {
      const [key, want] = check.expectJson.split("=");
      let got;
      try {
        got = JSON.parse(result.body)?.[key];
      } catch {
        got = "(bukan JSON)";
      }
      if (String(got) !== want) {
        findings.add("high", "Uptime", `${check.name} melaporkan ${key}=${got}`, "kemungkinan database/ dependensi terganggu");
        continue;
      }
    }
    if (result.ms > httpSlowMs) {
      findings.add("medium", "Uptime", `${check.name} lambat (${result.ms} ms)`, `ambang ${httpSlowMs} ms`);
    }
  }
}
