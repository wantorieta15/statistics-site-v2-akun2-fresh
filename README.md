# TalaStat 2 — Philippine National Statistics Portal

[![License: MIT](https://img.shields.io/badge/License-MIT-teal.svg)](LICENSE)
[![make.fun bounty](https://img.shields.io/badge/make.fun-best%20national%20statistics%20site-amber)](https://make.fun/c/best-national-statistics-site-20261126-0539)
[![Status: working offline](https://img.shields.io/badge/status-working%20offline-brightgreen)](app/index.html)

**TalaStat 2** is an independent national statistics portal for the Philippines, built for the
[make.fun "best national statistics site" bounty](https://make.fun/c/best-national-statistics-site-20261126-0539).
It runs entirely offline from its own static files — desktop and phone, no network requests, no tracking.

## What is inside

Eight pages, all reached from the top navigation:

| Page | What it shows |
|---|---|
| Dashboard | Headline KPIs, GDP growth + inflation charts, biggest regions, fastest-growing ASEAN economies |
| Economy | Year picker (2019–2024) with live KPIs, line/bar chart toggle, nominal GDP, remittances |
| Population | Population trend, 2024 age structure, largest regions |
| Labour | Unemployment trend, employment by sector, highest minimum wages |
| Regions | All 17 regions — sortable table, island filter, search, CSV download |
| Prices | CPI trend, inflation by commodity group, retail prices 2019 vs 2024 |
| ASEAN Compare | All 10 ASEAN members, sortable — growth, population, GDP per capita |
| Calculators | Three live calculators: inflation, compound growth, remittance |

## Verified calculator answers

- **Inflation:** ₱1,000 in 2019 → **₱1,234** in 2024 (CPI 102.5 → 126.5)
- **Growth:** ₱100,000 at 5.6% for 10 years → **₱172,440** (1.056¹⁰ = 1.7244)
- **Remittance:** $500 × ₱58 → **₱29,000**

## Data

Figures compiled from Philippine Statistics Authority (PSA), Bangko Sentral ng Pilipinas (BSP)
and World Bank open data, 2019–2024. Regional populations are the 2020 census. Values are
rounded public figures; totals may differ by rounding.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Hand the entry in (Node 22, standard library only):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Run `main.ts` twice — both runs must write byte-identical output.

## Screenshots

Four real renders live in `screenshots/` (see `SHOTS.md`): dashboard, ASEAN compare,
calculators, and regions on a phone (390×844).

## Author

Built by **@wantorieta15** for make.fun. MIT licensed.
