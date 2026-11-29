// Build data/*.csv from the OECD files in archive/ (see scripts/fetch.mjs).
//   node scripts/build.mjs        (no dependencies; Node 18+)
//
//   data/top-rates.csv   country x year: the top statutory personal income tax rate,
//                        the earnings threshold where it first applies (multiple of
//                        the average wage), the marginal rates at that threshold and
//                        the average wage (OECD dataflow DF_PIT_TOP_EARN_THRESH)
//   data/tax-wedge.csv   country x year: average tax wedge, average income tax rate
//                        and average rate of income tax plus employee social security
//                        contributions, single person without children at 100% of the
//                        average wage (OECD Taxing Wages, dataflow DF_TW_COMP)
//
// Every value is OECD's own, copied unchanged (no rounding, no arithmetic), except two
// country-years withheld from top-rates.csv as evident errors (see WITHHELD). Columns are
// read by their SDMX code names. The build stops if a measure or unit it expects is
// missing, if a value appears twice, if a rate falls outside 0-100, or if the panel
// has gaps.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const A = (f) => join(ROOT, "archive", f);

function fail(msg) { console.error(`build: ${msg}`); process.exit(1); }

// RFC 4180 CSV parser. SDMX-CSV with labels repeats or blanks some header names;
// the first column with a given name wins, which is the code column.
function parseCSV(text) {
  const rows = [];
  let row = [], field = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else q = false; }
      else field += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); rows.push(row); row = []; field = "";
    } else field += c;
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  const [head, ...body] = rows.filter((r) => r.length > 1 || r[0] !== "");
  const idx = {};
  head.forEach((h, i) => { if (h && !(h in idx)) idx[h] = i; });
  return body.map((r) => Object.fromEntries(Object.entries(idx).map(([h, i]) => [h, r[i]])));
}
const load = (f) => parseCSV(readFileSync(A(f), "utf8").replace(/^﻿/, ""));

// English names of the codes in a codelist of a structure file.
function codelist(xmlFile, id) {
  const xml = readFileSync(A(xmlFile), "utf8");
  const m = xml.match(new RegExp(`<structure:Codelist [^>]*id="${id}"[^>]*>([\\s\\S]*?)</structure:Codelist>`));
  if (!m) fail(`${xmlFile}: codelist ${id} not found`);
  const out = {};
  for (const c of m[1].matchAll(/<structure:Code id="([^"]+)"[^>]*>([\s\S]*?)<\/structure:Code>/g)) {
    const n = c[2].match(/<common:Name xml:lang="en">([^<]*)</);
    if (n) out[c[1]] = n[1].replace(/&amp;/g, "&").replace(/&apos;/g, "'").replace(/&quot;/g, '"');
  }
  return out;
}

function csvCell(v) {
  const s = v === null || v === undefined ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
function write(file, columns, rows) {
  const lines = [columns.join(","), ...rows.map((r) => columns.map((c) => csvCell(r[c])).join(","))];
  writeFileSync(join(ROOT, "data", file), lines.join("\n") + "\n");
  console.log(`data/${file}: ${rows.length} rows`);
}

// Values withheld from data/top-rates.csv (left empty), hand-checked against the
// neighbouring years. The OECD figures stay in archive/pit-top-rate.csv. Any other rate
// outside 0-100 stops the build; a new suspect value is added here only after a look.
const WITHHELD = {
  // Published as top statutory rate 122.796992%, threshold 0.51705 times the average
  // wage, marginal rates 111.94% and 125.74%: out of line with 2012 (54.4%, 15.5x) and
  // 2014 (54.5%, 15.1x); these values are treated as a suspected source anomaly, not a confirmed OECD error.
  "FRA|2013": ["top_statutory_rate", "top_rate_threshold_aw", "marginal_pit_rate_at_threshold", "marginal_pit_ssc_rate_at_threshold"],
  // Published as top statutory rate 0, threshold 0, marginal PIT rate 0 and marginal
  // PIT+SSC rate 10.5 (the employee SSC rate alone): Latvia levies a progressive income
  // tax (31.155779% top rate in 2021-2024 in the same table), so 2025 looks unfilled.
  "LVA|2025": ["top_statutory_rate", "top_rate_threshold_aw", "marginal_pit_rate_at_threshold", "marginal_pit_ssc_rate_at_threshold"],
};
const KNOWN_OVER_100 = new Set(["FRA|2013"]);

// Pivot one dataflow: measures (code + unit) -> output columns.
function pivot({ file, structure, filter, columns, isRate }) {
  const rows = load(file).filter(filter);
  const names = codelist(structure, "CL_AREA");
  const byKey = new Map();
  const seen = new Set();
  for (const r of rows) {
    const col = columns[`${r.MEASURE}|${r.UNIT_MEASURE}`];
    if (!col) continue;
    if (!/^\d{4}$/.test(r.TIME_PERIOD)) fail(`${file}: unexpected period ${r.TIME_PERIOD}`);
    if (r.OBS_VALUE === "") continue; // not published: left empty
    const v = Number(r.OBS_VALUE);
    if (!Number.isFinite(v)) fail(`${file}: bad value ${r.OBS_VALUE} for ${r.REF_AREA} ${r.TIME_PERIOD} ${col}`);
    if (isRate(col) && (v < 0 || v > 100) && !KNOWN_OVER_100.has(`${r.REF_AREA}|${r.TIME_PERIOD}`)) fail(`${file}: rate out of range ${v} for ${r.REF_AREA} ${r.TIME_PERIOD} ${col}`);
    const key = `${r.REF_AREA}|${r.TIME_PERIOD}`;
    if (seen.has(`${key}|${col}`)) fail(`${file}: duplicate ${key} ${col}`);
    seen.add(`${key}|${col}`);
    if (!names[r.REF_AREA]) fail(`${file}: no name for area ${r.REF_AREA}`);
    if (!byKey.has(key)) byKey.set(key, { country_code: r.REF_AREA, country: names[r.REF_AREA], year: Number(r.TIME_PERIOD) });
    byKey.get(key)[col] = r.OBS_VALUE;
  }
  const out = [...byKey.values()].sort((a, b) => a.country_code.localeCompare(b.country_code) || a.year - b.year);
  // Every expected column must appear, and the panel must be complete.
  const cols = Object.values(columns);
  for (const c of cols) if (!out.some((r) => r[c] !== undefined)) fail(`${file}: measure for ${c} missing`);
  const areas = new Set(out.map((r) => r.country_code)), years = new Set(out.map((r) => r.year));
  if (out.length !== areas.size * years.size) fail(`${file}: panel has gaps (${out.length} rows, ${areas.size} areas x ${years.size} years)`);
  const ys = [...years].sort();
  if (ys.at(-1) - ys[0] + 1 !== ys.length) fail(`${file}: years not continuous`);
  return out;
}

const TOP_COLS = {
  "TS_PIT|PT_WG_EARN_G": "top_statutory_rate",
  "TS_PIT_TH|FCTR_WG_A_SAL_A": "top_rate_threshold_aw",
  "PIT_R_TH|PT_WG_EARN_G": "marginal_pit_rate_at_threshold",
  "PIT_SSC_R_TH|PT_WG_EARN_G": "marginal_pit_ssc_rate_at_threshold",
  "WGE|XDC": "average_wage_national_currency",
  "WGE|USD_PPP": "average_wage_usd_ppp",
};
const top = pivot({
  file: "pit-top-rate.csv",
  structure: "pit-top-rate-structure.xml",
  filter: (r) => r.FREQ === "A" && r.SECTOR === "S13",
  columns: TOP_COLS,
  isRate: (c) => c.endsWith("_rate") || c.endsWith("_rate_at_threshold"),
});
for (const [key, cols] of Object.entries(WITHHELD)) {
  const r = top.find((t) => `${t.country_code}|${t.year}` === key);
  if (!r) fail(`withheld ${key}: no such row`);
  for (const c of cols) r[c] = "";
}
for (const r of top) {
  for (const c of Object.values(TOP_COLS)) if (r[c] === undefined) fail(`top-rates: ${r.country_code} ${r.year} missing ${c}`);
  if (r.top_statutory_rate === "") continue;
  if (Number(r.top_rate_threshold_aw) < 0) fail(`top-rates: threshold negative for ${r.country_code} ${r.year}`);
  // Adding employee SSC can only raise the marginal rate (allow 0.01 for rounding).
  if (Number(r.marginal_pit_ssc_rate_at_threshold) + 0.01 < Number(r.marginal_pit_rate_at_threshold))
    fail(`top-rates: PIT+SSC marginal rate below PIT marginal rate for ${r.country_code} ${r.year}`);
}
write("top-rates.csv", ["country_code", "country", "year", ...Object.values(TOP_COLS)], top);

const TW_COLS = {
  "AV_TW|PT_COS_LB": "average_tax_wedge",
  "AV_ITR|PT_WG_EARN_G": "average_income_tax_rate",
  "AV_RITEESSC|PT_WG_EARN_G": "average_income_tax_and_employee_ssc_rate",
};
const tw = pivot({
  file: "taxing-wages.csv",
  structure: "taxing-wages-structure.xml",
  filter: (r) => r.FREQ === "A" && r.HOUSEHOLD_TYPE === "S_C0" && r.INCOME_PRINCIPAL === "AW100" && r.INCOME_SPOUSE === "_Z",
  columns: TW_COLS,
  isRate: () => true,
});
for (const r of tw) {
  for (const c of Object.values(TW_COLS)) if (r[c] === undefined) fail(`tax-wedge: ${r.country_code} ${r.year} missing ${c}`);
  if (Number(r.average_income_tax_and_employee_ssc_rate) + 0.01 < Number(r.average_income_tax_rate))
    fail(`tax-wedge: income tax + employee SSC below income tax for ${r.country_code} ${r.year}`);
}
write("tax-wedge.csv", ["country_code", "country", "year", ...Object.values(TW_COLS)], tw);
