Japan, Denmark and France tax top earners at about 55%, more than three times Hungary's 15%. Top income tax rates, the earnings where they start, and the tax taken from an average worker's wage, for 38 OECD countries since 2000.

## Coverage and sources

Statutory personal income tax rates and modelled tax burdens for specified single-worker households in 38 OECD member countries, 2000-2025, from the OECD Tax Database and OECD Taxing Wages. Two tables: the top statutory personal income tax rate in each country and year, the earnings level where it starts (as a multiple of the average wage) and the marginal rates at that level; and, for a single person without children earning the average wage, the average tax wedge and the average income tax rate. Rates are percentages. Every value is OECD's own, copied unchanged. Source: OECD. Package licence: CC BY 4.0; see the licensing assessment.

This is a snapshot of OECD's figures as retrieved on 29 November 2026; updated quarterly (see Upkeep).

## What stands out

Among the 37 OECD countries with retained observations for 2025, Japan had the highest combined central and sub-central top statutory personal income tax rate, as OECD computes it: 55.945%, just above Denmark (55.904%) and France (55.368%). Latvia's observation is withheld. The top-rate threshold was 1.24 times the average wage in Denmark, 7.67 times in Japan and 12.94 times in France.

Top rates fell in the 2000s and have partly come back. For the fixed set of 38 countries that were OECD members in 2025, the simple unweighted mean top statutory rate was 44.3% in 2000, reached its minimum among complete years in 2000-2025 at 39.3% in 2009, and was 42.8% in 2024. The complete-panel comparison excludes 2013 and 2025 because France and Latvia, respectively, are withheld (see below); no missing rates are imputed. Thus 2024 is the latest year with all 38 rates.

## Data

### data/top-rates.csv

One row per country and year (38 countries x 2000-2025, 988 rows). From OECD's table "Personal income tax (PIT) - top statutory and marginal tax rate", which OECD describes as covering "a single person without dependants based on the earnings level where the top statutory personal income tax rate first applies. The marginal tax rates are derived on the basis of a unit increase in gross wage earnings at the threshold."

- `country_code`, `country`: ISO 3166-1 alpha-3 code and OECD's name.
- `year`: tax year.
- `top_statutory_rate`: top statutory personal income tax rate, % (OECD measure `TS_PIT`). It is the rate for general government, so central and sub-central (state, regional or local) income taxes are combined, as OECD computes them; for example Japan's includes the local inhabitants' tax.
- `top_rate_threshold_aw`: the earnings at which the top statutory rate first applies, as a multiple of the average wage (`TS_PIT_TH`). OECD does not publish this threshold in national currency in this table; multiplying by `average_wage_national_currency` gives an approximation.
- `marginal_pit_rate_at_threshold`: the marginal personal income tax rate at that threshold, % of gross wage earnings (`PIT_R_TH`). Because it is the tax on one more unit of earnings, allowances and credits that are withdrawn as income rises count, so it can be above or below the statutory rate.
- `marginal_pit_ssc_rate_at_threshold`: the same, including employee social security contributions (`PIT_SSC_R_TH`).
- `average_wage_national_currency`, `average_wage_usd_ppp`: OECD's average annual gross wage for the year, in national currency at current prices and in US dollars at purchasing power parities (`WGE`). The archive labels this series "National currency" (XDC) without identifying country-specific historical currency conventions. Values are reproduced without conversion; verify the relevant currency convention before interpreting pre-euro observations.

### data/tax-wedge.csv

One row per country and year (38 countries plus two OECD groupings x 2000-2025, 1,040 rows), from OECD Taxing Wages, for a single person without children earning 100% of the average wage.

- `country_code`, `country`: as above, plus OECD's own averages `OECD_REP` ("OECD average country") and `EU22OECD` ("European Union (22 countries) in OECD").
- `year`: tax year.
- `average_tax_wedge`: income tax plus employee and employer social security contributions (and payroll taxes, where they apply), less cash benefits, as a % of total labour costs (`AV_TW`).
- `average_income_tax_rate`: income tax as a % of gross wage earnings (`AV_ITR`).
- `average_income_tax_and_employee_ssc_rate`: income tax plus employee social security contributions as a % of gross wage earnings (`AV_RITEESSC`).

Under OECD's definition, total labour costs comprise gross wage earnings, employer social security contributions and payroll taxes where applicable. The tax wedge uses this denominator; the other two average rates use gross wage earnings, so they are not directly comparable with it. OECD excludes non-tax compulsory payments from the tax wedge.

## Coverage and caveats

- **Countries.** The 38 OECD members as of 2025, for every year from 2000, including years before a country joined (OECD backfills its tables).
- **Two country-years withheld.** OECD publishes France 2013 with a top statutory rate of 122.8%, starting at 0.52 times the average wage (54.4% at 15.5 times in 2012, 54.5% at 15.1 times in 2014), and Latvia 2025 with a top rate, threshold and marginal income tax rate of 0 (Latvia's top rate was 31.2% in 2021-2024 in the same table). We judge both to be suspected source anomalies (not confirmed by OECD), so the four rate and threshold columns are left empty for those two rows; the average wage is kept, and OECD's published raw values stay in the archived download. Latvia's 2025 row in `tax-wedge.csv` is OECD's as published.
- **Flat-rate systems.** In years with a single statutory rate (Estonia, Hungary from 2011, Czechia 2008-2020 and others in some years), that rate is also the top rate. OECD's reported statutory threshold can be zero or close to zero; allowances and credits mean this need not be the earnings level at which positive income tax becomes payable.
- **Statutory rates and modelled liabilities.** The top statutory rate describes the tax schedule; surcharges and special regimes are included only as OECD's table includes them. The second table calculates average rates for a single person without children earning the average wage; it is not an observed average across taxpayers. OECD's calculations may use estimated wage inputs. All observations in this archive carry OECD's "Normal value" status, which does not establish that every underlying wage is final or unestimated.
- **No arithmetic across OECD's measures.** The only aggregates here are OECD's own (`OECD_REP`, `EU22OECD`). The 38-country average in "What stands out" is a simple mean of `top_statutory_rate`, computed for this README (the command is in the repository's fact-check file); OECD publishes no average for this table.
- **Revisions.** OECD revises past years from time to time; this snapshot holds the figures as of 29 November 2026.

## Source and licence

Source: OECD, OECD Tax Database (personal income tax: top statutory and marginal tax rate) and OECD Taxing Wages (comparative country indicators), retrieved from the OECD Data Explorer API, https://sdmx.oecd.org/public/rest/ (dataflows `OECD.CTP.TPS:DSD_TAX_PIT@DF_PIT_TOP_EARN_THRESH` and `OECD.CTP.TPS:DSD_TAX_WAGES_COMP@DF_TW_COMP`). The same tables can be browsed at https://data-explorer.oecd.org/. `archive/PROVENANCE.md` lists the requests and checksums; `scripts/fetch.mjs` downloads the data and `scripts/build.mjs` rebuilds the CSVs.

Licence: Creative Commons Attribution 4.0 International (CC BY 4.0) is our licensing choice for this package, not a quotation of an explicit licence designation for these source tables. Our assessment is that OECD's data terms permit redistribution and adaptation with attribution: https://www.oecd.org/en/about/terms-conditions.html. Please cite: OECD (2026), OECD Tax Database and Taxing Wages, https://sdmx.oecd.org/public/rest/ (accessed 2026-11-29). This dataset is a reformatting of OECD's tables and is not an official OECD product.

## Upkeep

Living: a GitHub Actions workflow (`.github/workflows/update.yml`) re-fetches the source every quarter (13th to 18th of January, April, July and October) and rebuilds `data/`. Source endpoint: the `OECD.CTP.TPS` dataflows for top personal income tax rates and Taxing Wages on the OECD Data Explorer SDMX API (`https://sdmx.oecd.org/public/rest/`, no key). The fetch uses curl, waits 15 seconds between requests and retries when OECD answers 429 or 500. If the data changed, the workflow pushes a `refresh/<date>` branch and opens an issue rather than committing to main, because this README and the view descriptions quote dated figures: update them, fact-check any changed headline number, then merge. The build stops if the structure or the numbers stop making sense. To refresh by hand, run `node scripts/fetch.mjs` and `node scripts/build.mjs`.
