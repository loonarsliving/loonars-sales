// Satu koneksi, satu query per database per run: SELECT security_agent.snapshot().
// Role yang dipakai hanya bisa EXECUTE fungsi itu (lihat agent/sql/).

import pg from "pg";

export async function fetchSnapshot(connectionString) {
  const ca = process.env.DB_CA_CERT;
  const client = new pg.Client({
    connectionString,
    ssl: ca ? { ca, rejectUnauthorized: true } : { rejectUnauthorized: false },
    connectionTimeoutMillis: 10_000,
    statement_timeout: 5_000,
    query_timeout: 8_000,
    application_name: "loonars-security-agent",
  });
  await client.connect();
  try {
    const { rows } = await client.query("select security_agent.snapshot() as s");
    return { snapshot: rows[0].s, tlsVerified: Boolean(ca) };
  } finally {
    await client.end().catch(() => {});
  }
}
