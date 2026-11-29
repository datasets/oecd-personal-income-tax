# Fact check: oecd-personal-income-tax

Claims (README "What stands out"): in 2025 Japan had the highest top statutory personal income tax rate in the OECD, 55.945%, above Denmark (55.904%) and France (55.368%); the top rate starts at 1.24 times the average wage in Denmark, 7.67 in Japan and 12.94 in France. The unweighted average top rate across the 38 members was 44.3% in 2000, lowest at 39.3% in 2009, and 42.8% in 2024, the latest year with all 38 (2025 has 37: Latvia withheld).

Also in README: 988 rows in top-rates.csv (38 countries x 2000-2025), 1,040 rows in tax-wedge.csv.

Recompute (run in the dataset root):

```sh
node -e 'const fs=require("fs");const rd=f=>{const L=fs.readFileSync(f,"utf8").trim().split("
");const h=L[0].split(",");return L.slice(1).map(l=>Object.fromEntries(l.split(",").map((v,i)=>[h[i],v])))};const R=rd("data/top-rates.csv"),T=rd("data/tax-wedge.csv");const top=R.filter(r=>r.year=="2025"&&r.top_statutory_rate!=="").sort((a,b)=>b.top_statutory_rate-a.top_statutory_rate).slice(0,3).map(r=>r.country+" "+r.top_statutory_rate+" from "+r.top_rate_threshold_aw+"x AW");const avg=y=>{const s=R.filter(r=>r.year==y&&r.top_statutory_rate!=="");return s.length+" countries, mean "+(s.reduce((a,r)=>a+ +r.top_statutory_rate,0)/s.length).toFixed(2)};const years=[...new Set(R.map(r=>r.year))];const lowest=years.filter(y=>R.filter(r=>r.year==y&&r.top_statutory_rate!=="").length==38).map(y=>[y,+avg(y).split("mean ")[1]]).sort((a,b)=>a[1]-b[1])[0];console.log({top2025:top,avg2000:avg("2000"),avg2009:avg("2009"),avg2024:avg("2024"),avg2025:avg("2025"),lowest38CountryMean:lowest,topRatesRows:R.length,countries:new Set(R.map(r=>r.country_code)).size,years:years[0]+"-"+years.at(-1),taxWedgeRows:T.length})'
```

Output:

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
- The two withheld rows (France 2013, Latvia 2025): see `archive/PROVENANCE.md`; the judgement that they are errors is the wrangler's, made from neighbouring years only (OECD's explanatory notes on www.oecd.org could not be fetched).
- Licence: https://www.oecd.org/en/about/terms-conditions.html returned 403 (Cloudflare challenge) to the scripted request, so the CC BY 4.0 wording is not quoted from an archived copy. Check the page by hand.
