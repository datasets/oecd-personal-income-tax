// Download the OECD Tax Database tables used here from the OECD Data Explorer
// SDMX API (https://sdmx.oecd.org/public/rest/, no key needed) into archive/.
//   node scripts/fetch.mjs        (no dependencies; Node 18+)
//
// Two dataflows, both from the OECD Centre for Tax Policy and Administration
// (agency OECD.CTP.TPS). The current version of each dataflow is looked up first
// (the API lists every version; the build reads the one fetched), then:
//   DSD_TAX_PIT@DF_PIT_TOP_EARN_THRESH   Personal income tax (PIT) - top statutory
//                                        and marginal tax rate (all observations)
//     -> archive/pit-top-rate.csv, archive/pit-top-rate-structure.xml
//   DSD_TAX_WAGES_COMP@DF_TW_COMP        Labour taxation (Taxing Wages) - OECD
//                                        comparative country indicators, filtered to
//                                        a single person without children at 100% of
//                                        the average wage, three average-rate measures
//     -> archive/taxing-wages.csv, archive/taxing-wages-structure.xml
// Data are requested as SDMX-CSV with codes and labels (format=csvfilewithlabels;
// the codes-only format returns HTTP 500 for the Taxing Wages flow). The build reads
// the code columns by name; names and
// definitions come from the structure files (dataflow, data structure, codelists).
//
// Writes archive/sources.json (URL, bytes, sha256, retrieval date). Requests carry
// an identified User-Agent with a project contact; no personal details.

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ARCHIVE = join(dirname(fileURLToPath(import.meta.url)), "..", "archive");
const UA = "datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)";
const API = "https://sdmx.oecd.org/public/rest";
const AGENCY = "OECD.CTP.TPS";

const FLOWS = [
  { id: "DSD_TAX_PIT@DF_PIT_TOP_EARN_THRESH", key: "all", out: "pit-top-rate" },
  // REF_AREA.MEASURE.UNIT_MEASURE.HOUSEHOLD_TYPE.INCOME_PRINCIPAL.INCOME_SPOUSE.FREQ
  { id: "DSD_TAX_WAGES_COMP@DF_TW_COMP", key: ".AV_TW+AV_ITR+AV_RITEESSC..S_C0.AW100._Z.A", out: "taxing-wages" },
];

const sha = (b) => createHash("sha256").update(b).digest("hex");

// curl, not Node's fetch: OECD answers Node's HTTP/1.1 client with HTTP 500 on the larger files and to
// GitHub Actions runners (the same URL returns 200 to curl). It also rate-limits with 429 or 500, so
// space requests 15 s apart and retry with back-off. Pattern: datasets/plastic-waste-by-country.
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(url, accept) {
  await pause(15000);
  const args = ["-sS", "--fail", "--compressed", "-L", "-A", UA];
  if (accept) args.push("-H", `Accept: ${accept}`);
  for (let attempt = 1; ; attempt++) {
    try {
      return execFileSync("curl", [...args, url], { maxBuffer: 256 * 1024 * 1024 });
    } catch (e) {
      if (attempt >= 8) throw new Error(`${url}: ${String(e.stderr ?? e.message).trim()}`);
      await pause(30000 * attempt);
    }
  }
}

// Highest version of a dataflow (versions look like 1.0, 2.1).
async function latestVersion(id) {
  const xml = (await get(`${API}/dataflow/${AGENCY}/${id}/all`)).toString("utf8");
  const versions = [...xml.matchAll(/<structure:Dataflow [^>]*version="([^"]+)"/g)].map((m) => m[1]);
  if (!versions.length) throw new Error(`no versions listed for ${id}`);
  const n = (v) => v.split(".").map(Number);
  versions.sort((a, b) => { const [x, y] = [n(a), n(b)]; for (let i = 0; i < Math.max(x.length, y.length); i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); } return 0; });
  return versions.at(-1);
}

const files = [];
for (const f of FLOWS) {
  const version = await latestVersion(f.id);
  const structureUrl = `${API}/dataflow/${AGENCY}/${f.id}/${version}?references=all`;
  const dataUrl = `${API}/data/${AGENCY},${f.id},${version}/${f.key}?dimensionAtObservation=AllDimensions&format=csvfilewithlabels`;
  const structure = await get(structureUrl);
  const data = await get(dataUrl);
  const text = data.toString("utf8");
  if (!/^(STRUCTURE|DATAFLOW),/.test(text)) throw new Error(`${f.id}: not SDMX-CSV: ${text.slice(0, 120)}`);
  writeFileSync(join(ARCHIVE, `${f.out}-structure.xml`), structure);
  writeFileSync(join(ARCHIVE, `${f.out}.csv`), data);
  const rows = text.trim().split("\n").length - 1;
  files.push(
    { name: `${f.out}.csv`, dataflow: `${AGENCY}:${f.id}(${version})`, url: dataUrl, bytes: data.length, sha256: sha(data), rows },
    { name: `${f.out}-structure.xml`, dataflow: `${AGENCY}:${f.id}(${version})`, url: structureUrl, bytes: structure.length, sha256: sha(structure) },
  );
  console.log(`${f.id} v${version}: ${rows} observations`);
}

writeFileSync(
  join(ARCHIVE, "sources.json"),
  JSON.stringify({ retrieved: new Date().toISOString().slice(0, 10), userAgent: UA, files }, null, 2) + "\n",
);
