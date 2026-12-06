// Parser jadwal cron 5-kolom (menit jam tgl bulan hari) dalam UTC — sama
// dengan zona default pg_cron dan Vercel Cron. Tanpa dependensi.

const RANGES = [
  [0, 59], // menit
  [0, 23], // jam
  [1, 31], // tanggal
  [1, 12], // bulan
  [0, 7],  // hari (0 dan 7 = Minggu)
];

function parseField(field, [min, max]) {
  const out = new Set();
  for (const part of field.split(",")) {
    const m = part.match(/^(\*|\d+(?:-\d+)?)(?:\/(\d+))?$/);
    if (!m) return null;
    const step = m[2] ? Number(m[2]) : 1;
    if (step < 1) return null;
    let lo, hi;
    if (m[1] === "*") {
      [lo, hi] = [min, max];
    } else if (m[1].includes("-")) {
      [lo, hi] = m[1].split("-").map(Number);
    } else {
      lo = Number(m[1]);
      hi = m[2] ? max : lo; // "5/15" = mulai 5, tiap 15
    }
    if (lo < min || hi > max || lo > hi) return null;
    for (let v = lo; v <= hi; v += step) out.add(v);
  }
  return out;
}

/** Kembalikan matcher, atau null kalau formatnya tidak dikenali (mis. "30 seconds"). */
export function parseCron(expr) {
  const fields = String(expr).trim().split(/\s+/);
  if (fields.length !== 5) return null;
  const sets = fields.map((f, i) => parseField(f, RANGES[i]));
  if (sets.some((s) => s === null)) return null;
  const [min, hour, dom, mon, dowRaw] = sets;
  const dow = new Set([...dowRaw].map((d) => (d === 7 ? 0 : d)));
  const domStar = fields[2] === "*";
  const dowStar = fields[4] === "*";
  return (d) => {
    if (!min.has(d.getUTCMinutes()) || !hour.has(d.getUTCHours()) || !mon.has(d.getUTCMonth() + 1)) {
      return false;
    }
    const domOk = dom.has(d.getUTCDate());
    const dowOk = dow.has(d.getUTCDay());
    // Aturan cron standar: kalau tanggal DAN hari sama-sama dibatasi, cukup salah satu cocok.
    if (!domStar && !dowStar) return domOk || dowOk;
    return domOk && dowOk;
  };
}

/**
 * Waktu jadwal terakhir pada/ sebelum `before`, dicari mundur paling jauh
 * `lookbackDays`. null kalau tidak ada jadwal di jendela itu (mis. cron
 * bulanan) atau format tidak dikenal.
 */
export function previousFire(expr, before, lookbackDays) {
  const match = parseCron(expr);
  if (!match) return null;
  const t = new Date(before);
  t.setUTCSeconds(0, 0);
  const stop = before.getTime() - lookbackDays * 86_400_000;
  while (t.getTime() >= stop) {
    if (match(t)) return new Date(t);
    t.setUTCMinutes(t.getUTCMinutes() - 1);
  }
  return null;
}
