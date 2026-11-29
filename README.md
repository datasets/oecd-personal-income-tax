How much income tax people pay in the 38 OECD member countries, 2000-2025, from the OECD Tax Database and OECD Taxing Wages. Two tables: the top statutory personal income tax rate in each country and year, the earnings level where it starts (as a multiple of the average wage) and the marginal rates at that level; and, for a single person without children earning the average wage, the average tax wedge and the average income tax rate. Rates are percentages. Every value is OECD's own, copied unchanged. Source: OECD (CC BY 4.0).

The data are updated annually from the OECD Data Explorer API: a monthly job fetches the tables and commits only when OECD's figures change (new years usually arrive in the spring, with OECD's Taxing Wages report).

## What stands out

In 2025 Japan had the highest top statutory personal income tax rate in the OECD, 55.945%, a hair above Denmark (55.904%) and France (55.368%). Where the top rate starts differs far more: in Denmark it applies from 1.24 times the average wage, in Japan from 7.67 times and in France from 12.94 times.

Top rates fell in the 2000s and have partly come back. Across the 38 member countries the simple (unweighted) average top rate was 44.3% in 2000, reached its lowest point, 39.3%, in 2009, and was 42.8% in 2024, the latest year with a value for all 38. (OECD's 2025 figures for Latvia are withheld here; see below.)

## Data

### data/top-rates.csv

One row per country and year (38 countries x 2000-2025, 988 rows). From OECD's table "Personal income tax (PIT) - top statutory and marginal tax rate", which OECD describes as covering "a single person without dependants based on the earnings level where the top statutory personal income tax rate first applies. The marginal tax rates are derived on the basis of a unit increase in gross wage earnings at the threshold."

- `country_code`, `country`: ISO 3166-1 alpha-3 code and OECD's name.
- `year`: tax year.
- `top_statutory_rate`: top statutory personal income tax rate, % (OECD measure `TS_PIT`). It is the rate for general government, so central and sub-central (state, regional or local) income taxes are combined, as OECD computes them; for example Japan's includes the local inhabitants' tax.
- `top_rate_threshold_aw`: the earnings at which the top statutory rate first applies, as a multiple of the average wage (`TS_PIT_TH`). OECD does not publish this threshold in national currency in this table; multiplying by `average_wage_national_currency` gives an approximation.
- `marginal_pit_rate_at_threshold`: the marginal personal income tax rate at that threshold, % of gross wage earnings (`PIT_R_TH`). Because it is the tax on one more unit of earnings, allowances and credits that are withdrawn as income rises count, so it can be above or below the statutory rate.
- `marginal_pit_ssc_rate_at_threshold`: the same, including employee social security contributions (`PIT_SSC_R_TH`).
- `average_wage_national_currency`, `average_wage_usd_ppp`: OECD's average annual gross wage for the year, in national currency at current prices and in US dollars at purchasing power parities (`WGE`). Euro-area countries are in euros for every year, including years before they adopted the euro.

### data/tax-wedge.csv

One row per country and year (38 countries plus two OECD groupings x 2000-2025, 1,040 rows), from OECD Taxing Wages, for a single person without children earning 100% of the average wage.

- `country_code`, `country`: as above, plus OECD's own averages `OECD_REP` ("OECD average country") and `EU22OECD` ("European Union (22 countries) in OECD").
- `year`: tax year.
- `average_tax_wedge`: income tax plus employee and employer social security contributions (and payroll taxes, where they apply), less cash benefits, as a % of total labour costs (`AV_TW`).
- `average_income_tax_rate`: income tax as a % of gross wage earnings (`AV_ITR`).
- `average_income_tax_and_employee_ssc_rate`: income tax plus employee social security contributions as a % of gross wage earnings (`AV_RITEESSC`).

The tax wedge is measured against labour costs (gross wage plus employer contributions); the two average rates are measured against the gross wage, so they are not directly comparable with it.

## Coverage and caveats

- **Countries.** The 38 OECD members as of 2025, for every year from 2000, including years before a country joined (OECD backfills its tables).
- **Two country-years withheld.** OECD publishes France 2013 with a top statutory rate of 122.8%, starting at 0.52 times the average wage (54.4% at 15.5 times in 2012, 54.5% at 15.1 times in 2014), and Latvia 2025 with a top rate, threshold and marginal income tax rate of 0 (Latvia's top rate was 31.2% in 2021-2024 in the same table). Both look like errors in OECD's table, so the four rate and threshold columns are left empty for those two rows; the average wage is kept, and OECD's figures stay in the archived download. Latvia's 2025 row in `tax-wedge.csv` is OECD's as published.
- **Flat-rate systems.** Where everyone pays one rate (Estonia, Hungary from 2011, Czechia 2008-2020 and others in some years), the "top" rate is that rate and the threshold is where tax starts, which can be 0 or close to 0.
- **Statutory rates, not what people pay.** The top statutory rate is the highest rate in the schedule. Most people pay less on average, which is what the second table shows; surcharges and special regimes are included only as OECD's table includes them.
- **No arithmetic across OECD's measures.** The only aggregates here are OECD's own (`OECD_REP`, `EU22OECD`). The 38-country average in "What stands out" is a simple mean of `top_statutory_rate`, computed for this README (the command is in the repository's fact-check file); OECD publishes no average for this table.
- **Revisions.** OECD revises past years from time to time; each refresh takes OECD's current figures.

## Source and licence

Source: OECD, OECD Tax Database (personal income tax: top statutory and marginal tax rate) and OECD Taxing Wages (comparative country indicators), retrieved from the OECD Data Explorer API, https://sdmx.oecd.org/public/rest/ (dataflows `OECD.CTP.TPS:DSD_TAX_PIT@DF_PIT_TOP_EARN_THRESH` and `OECD.CTP.TPS:DSD_TAX_WAGES_COMP@DF_TW_COMP`). The same tables can be browsed at https://data-explorer.oecd.org/. `archive/PROVENANCE.md` lists the requests and checksums; `scripts/fetch.mjs` downloads the data and `scripts/build.mjs` rebuilds the CSVs.

Licence: Creative Commons Attribution 4.0 International (CC BY 4.0). OECD makes its data available under CC BY 4.0 under its Terms and Conditions, https://www.oecd.org/en/about/terms-conditions.html. Please cite: OECD, OECD Tax Database and Taxing Wages. This dataset is a reformatting of OECD's tables and is not an official OECD product.
