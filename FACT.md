# Fact check: oecd-personal-income-tax

Claims (README "What stands out"): among the 37 retained country observations for 2025, Japan had the highest combined central and sub-central top statutory personal income tax rate under OECD's definition: 55.945%, above Denmark (55.904%) and France (55.368%); Latvia is withheld. The corresponding thresholds were 7.67, 1.24 and 12.94 times the average wage. For the fixed set of 38 countries that were OECD members in 2025, the simple unweighted mean top statutory rate was 44.3% in 2000, reached its minimum among complete years in 2000-2025 at 39.3% in 2009, and was 42.8% in 2024. The complete-panel comparison excludes 2013 and 2025 because France and Latvia, respectively, are withheld; no missing rates are imputed. Thus 2024 is the latest year with all 38 rates.

Also in README: 988 rows in top-rates.csv (38 countries x 2000-2025), 1,040 rows in tax-wedge.csv.

Recompute (run from a fresh shell in the dataset root; reads only the local CSVs, no network):

```sh
node -e 'const fs=require("fs");const rd=f=>{const L=fs.readFileSync(f,"utf8").trim().split("\n");const h=L[0].split(",");return L.slice(1).map(l=>Object.fromEntries(l.split(",").map((v,i)=>[h[i],v])))};const R=rd("data/top-rates.csv"),T=rd("data/tax-wedge.csv");const top=R.filter(r=>r.year=="2025"&&r.top_statutory_rate!=="").sort((a,b)=>b.top_statutory_rate-a.top_statutory_rate).slice(0,3).map(r=>r.country+" "+r.top_statutory_rate+" from "+r.top_rate_threshold_aw+"x AW");const avg=y=>{const s=R.filter(r=>r.year==y&&r.top_statutory_rate!=="");return s.length+" countries, mean "+(s.reduce((a,r)=>a+ +r.top_statutory_rate,0)/s.length).toFixed(2)};const years=[...new Set(R.map(r=>r.year))];const lowest=years.filter(y=>R.filter(r=>r.year==y&&r.top_statutory_rate!=="").length==38).map(y=>[y,+avg(y).split("mean ")[1]]).sort((a,b)=>a[1]-b[1])[0];console.log({top2025:top,avg2000:avg("2000"),avg2009:avg("2009"),avg2024:avg("2024"),avg2025:avg("2025"),lowest38CountryMean:lowest,topRatesRows:R.length,countries:new Set(R.map(r=>r.country_code)).size,years:years[0]+"-"+years.at(-1),taxWedgeRows:T.length})'
```

Output (run 2026-11-29 from a fresh shell, after the fact-check fixes):

```
{
  top2025: [
    'Japan 55.945 from 7.669291x AW',
    'Denmark 55.9044 from 1.238198x AW',
    'France 55.368 from 12.941798x AW'
  ],
  avg2000: '38 countries, mean 44.30',
  avg2009: '38 countries, mean 39.29',
  avg2024: '38 countries, mean 42.77',
  avg2025: '37 countries, mean 43.15',
  lowest38CountryMean: [ '2009', 39.29 ],
  topRatesRows: 988,
  countries: 38,
  years: '2000-2025',
  taxWedgeRows: 1040
}
```

Things to check:

- Against the archive: `archive/pit-top-rate.csv`, rows `MEASURE=TS_PIT` for JPN, DNK, FRA in 2025 (55.945, 55.9044, 55.368) and `TS_PIT_TH` (7.669291, 1.238198, 12.941798).
- Japan's 55.945 = 45% national rate x 1.021 (reconstruction surtax) + 10% local inhabitants' tax; the README's "includes the local inhabitants' tax" rests on that arithmetic and on the measure being for general government (`SECTOR=S13`).
- The two withheld rows (France 2013, Latvia 2025): see `archive/PROVENANCE.md`; withholding them is our editorial judgement that they are suspected source anomalies, made from neighbouring years only and not confirmed by OECD. OECD's published raw values stay in `archive/pit-top-rate.csv`.
- Licence: CC BY 4.0 is our licensing choice for the package, based on our assessment that OECD's data terms (https://www.oecd.org/en/about/terms-conditions.html, section 3) permit redistribution and adaptation with attribution. OECD does not explicitly label these tables CC BY 4.0; nothing here is a quotation of an OECD licence designation.
