# Provenance

Retrieved 2026-11-29 by `scripts/fetch.mjs` from the OECD Data Explorer SDMX API (https://sdmx.oecd.org/public/rest/). No key is needed. Every request sends `User-Agent: datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)`; no personal details.

## What was fetched

The script first lists the versions of each dataflow and uses the highest (both dataflows were at that version on 2026-11-29: 1.0 and 2.1). It then downloads the structure (dataflow, data structure and codelists, `references=all`) and the data as SDMX-CSV with codes and labels (`format=csvfilewithlabels`; the codes-only `format=csvfile` returned HTTP 500 for the Taxing Wages query on 2026-11-29).

| File | Dataflow (agency OECD.CTP.TPS) | Query | Observations |
|---|---|---|---|
| `pit-top-rate.csv` | `DSD_TAX_PIT@DF_PIT_TOP_EARN_THRESH` v1.0, "Personal income tax (PIT) - top statutory and marginal tax rate" | `all` | 5,928 |
| `pit-top-rate-structure.xml` | the same, structure | `references=all` | |
| `taxing-wages.csv` | `DSD_TAX_WAGES_COMP@DF_TW_COMP` v2.1, "Labour taxation – OECD comparative country indicators" | `.AV_TW+AV_ITR+AV_RITEESSC..S_C0.AW100._Z.A` (all areas; three measures; single person, no children; 100% of the average wage; annual) | 3,120 |
| `taxing-wages-structure.xml` | the same, structure | `references=all` | |

`sources.json` records each URL, size, sha256 and the retrieval date. Files are stored as downloaded.

`pit-top-rate.csv` holds 38 countries x 26 years (2000-2025) x six measure/unit pairs: `TS_PIT` (top statutory PIT rate, % of gross wage earnings), `TS_PIT_TH` (its threshold, factor of the average annual wage), `PIT_R_TH` and `PIT_SSC_R_TH` (marginal rates at the threshold, % of gross wage earnings), and `WGE` (average wage, national currency and USD PPP). All are for institutional sector `S13` (general government). OECD's dataflow description: "A single person without dependants based on the earnings level where the top statutory personal income tax rate first applies. The marginal tax rates are derived on the basis of a unit increase in gross wage earnings at the threshold."

## What the build does

`scripts/build.mjs` reads the code columns by name, pivots each measure/unit pair to its own column and copies values unchanged. It stops if a measure is missing, a value is duplicated, the panel has gaps, a rate is outside 0-100 (other than France 2013, below) or a marginal rate including employee contributions is below the income-tax-only rate.

Two country-years are withheld from `data/top-rates.csv` (the four rate and threshold columns left empty; the average wage kept), after a hand check against neighbouring years in the same table:

| Country, year | OECD's published values | Why withheld |
|---|---|---|
| France 2013 | top rate 122.796992, threshold 0.51705 x AW, marginal PIT 111.944619, PIT+SSC 125.744619 | Suspected source anomaly, not confirmed by OECD: the published rate and threshold differ sharply from 2012 (54.404733% at 15.452696 x AW) and 2014 (54.501% at 15.054145 x AW). Withheld as an editorial judgement pending clarification. |
| Latvia 2025 | top rate 0, threshold 0, marginal PIT 0, PIT+SSC 10.5 | Suspected source anomaly, not confirmed by OECD: Latvia has a progressive income tax (31.155779 in 2021-2024 in the same table); 10.5 is the employee contribution alone; the row looks unfilled. Withheld as an editorial judgement pending clarification. |

A scan for year-on-year changes in the top rate above 8 points found these two plus changes that match known reforms (for example Czechia's 15% flat tax from 2008, the UK 50% rate from 2010, Hungary's flat tax from 2011, Slovakia's flat tax from 2004); those are kept. Israel 2002 (60.5, against 50 in 2001 and 2003) is kept as published but has not been checked against Israeli law.

## Licence

Package licence: Creative Commons Attribution 4.0 International (CC BY 4.0). Our understanding is that OECD's data terms permit redistribution and adaptation with attribution: https://www.oecd.org/en/about/terms-conditions.html. CC BY 4.0 is our licensing choice for this package, not a quotation of an explicit licence designation for these source tables. The OECD Data Explorer links to that page from its copyright notice ("OECD Terms & conditions", in the app configuration served at https://data-explorer.oecd.org/, retrieved 2026-11-29).

The terms page itself, and the other www.oecd.org pages tried (the Tax Database page), returned HTTP 403 with a Cloudflare "Just a moment..." challenge to the scripted request on 2026-11-29, so the page is not archived. A later fact check read it: section 1 discusses CC BY 4.0 for written content, and section 3 gives separate data reuse terms permitting adaptation and commercial redistribution with attribution, subject to exceptions; it does not explicitly label these tables CC BY 4.0. The figures themselves (tax rates, thresholds and wages) are facts. Credit: OECD, OECD Tax Database and Taxing Wages.
