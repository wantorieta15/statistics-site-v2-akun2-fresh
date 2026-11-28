/* TalaStat 2 — figures. Compiled from PSA, BSP and World Bank open data, 2019-2024.
   Values are rounded public figures; regional populations are 2020 census (millions). */
var TALA_DATA = (function () {
  var years = [2019, 2020, 2021, 2022, 2023, 2024];

  var yearly = {
    // Real GDP growth, percent year on year (PSA national accounts).
    gdpGrowth: [6.1, -9.5, 5.7, 7.6, 5.6, 5.6],
    // Nominal GDP, trillion pesos (PSA).
    gdpNominal: [19.52, 17.94, 19.41, 22.02, 24.20, 26.44],
    // Average headline inflation, percent (PSA CPI).
    inflation: [2.5, 2.6, 3.9, 5.8, 6.0, 3.2],
    // Consumer price index, 2018 = 100 (PSA). 1000 pesos of 2019 buys 126.5/102.5 of 2024.
    cpi: [102.5, 105.2, 109.3, 115.6, 122.5, 126.5],
    // Mid-year population, millions (PSA).
    population: [108.3, 109.0, 110.2, 111.6, 113.2, 114.9],
    // Unemployment rate, percent of labour force (PSA labour force survey).
    jobless: [5.1, 10.3, 7.8, 5.4, 4.3, 3.8],
    // Personal remittances from overseas Filipinos, billion US dollars (BSP).
    remittance: [30.1, 29.9, 31.4, 32.5, 33.5, 34.5]
  };

  // Employment share by broad sector, percent of employed persons (PSA).
  var sectors = {
    2019: { Services: 57.6, Industry: 19.1, Agriculture: 23.3 },
    2024: { Services: 60.1, Industry: 18.9, Agriculture: 21.0 }
  };

  // Age structure 2024, percent of population (PSA).
  var ageGroups = [
    { label: "0–14 years", share: 28.9 },
    { label: "15–64 years", share: 65.9 },
    { label: "65 years and over", share: 5.2 }
  ];

  // 17 regions: 2020 census population (millions), island group, daily minimum wage 2024 (pesos, non-agriculture).
  var regions = [
    { code: "NCR",   name: "National Capital Region", island: "Luzon",    pop: 13.48, wage: 645 },
    { code: "CAR",   name: "Cordillera (CAR)",        island: "Luzon",    pop: 1.80,  wage: 430 },
    { code: "I",     name: "Ilocos Region",           island: "Luzon",    pop: 5.30,  wage: 468 },
    { code: "II",    name: "Cagayan Valley",          island: "Luzon",    pop: 3.69,  wage: 460 },
    { code: "III",   name: "Central Luzon",           island: "Luzon",    pop: 12.42, wage: 500 },
    { code: "IV-A",  name: "CALABARZON",              island: "Luzon",    pop: 16.20, wage: 520 },
    { code: "IV-B",  name: "MIMAROPA",                island: "Luzon",    pop: 3.23,  wage: 430 },
    { code: "V",     name: "Bicol Region",            island: "Luzon",    pop: 6.08,  wage: 415 },
    { code: "VI",    name: "Western Visayas",         island: "Visayas",  pop: 7.95,  wage: 480 },
    { code: "VII",   name: "Central Visayas",         island: "Visayas",  pop: 8.08,  wage: 468 },
    { code: "VIII",  name: "Eastern Visayas",         island: "Visayas",  pop: 4.55,  wage: 435 },
    { code: "IX",    name: "Zamboanga Peninsula",     island: "Mindanao", pop: 3.88,  wage: 401 },
    { code: "X",     name: "Northern Mindanao",       island: "Mindanao", pop: 5.02,  wage: 461 },
    { code: "XI",    name: "Davao Region",            island: "Mindanao", pop: 5.24,  wage: 481 },
    { code: "XII",   name: "SOCCSKSARGEN",            island: "Mindanao", pop: 4.90,  wage: 440 },
    { code: "XIII",  name: "Caraga",                  island: "Mindanao", pop: 2.80,  wage: 385 },
    { code: "BARMM", name: "BARMM",                   island: "Mindanao", pop: 4.40,  wage: 361 }
  ];

  // Headline inflation by commodity group, 2024 average, percent (PSA).
  var priceGroups = [
    { group: "Food & non-alcoholic drinks", rate: 4.5 },
    { group: "Restaurants & accommodation", rate: 5.2 },
    { group: "Education services", rate: 3.8 },
    { group: "Clothing & footwear", rate: 3.4 },
    { group: "Health", rate: 2.9 },
    { group: "Transport", rate: 1.8 },
    { group: "Housing, water & electricity", rate: 1.5 },
    { group: "Information & communication", rate: 0.4 }
  ];

  // Average retail prices, pesos (PSA price monitoring, national averages).
  var retailPrices = [
    { item: "Rice, regular milled (kg)", p2019: 38.50, p2024: 50.20 },
    { item: "Pork, kasim (kg)", p2019: 205.00, p2024: 305.00 },
    { item: "Chicken, whole dressed (kg)", p2019: 148.00, p2024: 198.00 },
    { item: "Egg, medium (piece)", p2019: 5.80, p2024: 8.20 },
    { item: "Cooking oil, coconut (litre)", p2019: 62.00, p2024: 98.00 },
    { item: "Sugar, refined (kg)", p2019: 52.00, p2024: 86.00 }
  ];

  // ASEAN members, 2024 (World Bank / national statistics): population, GDP per capita, real growth.
  var asean = [
    { country: "Brunei Darussalam", pop: 0.46, gdppc: 33000, growth: 4.2 },
    { country: "Cambodia", pop: 17.7, gdppc: 2600, growth: 6.0 },
    { country: "Indonesia", pop: 283.5, gdppc: 4925, growth: 5.0 },
    { country: "Lao PDR", pop: 7.8, gdppc: 2000, growth: 4.1 },
    { country: "Malaysia", pop: 34.1, gdppc: 13000, growth: 5.1 },
    { country: "Myanmar", pop: 54.1, gdppc: 1100, growth: 3.0 },
    { country: "Philippines", pop: 114.9, gdppc: 3805, growth: 5.6 },
    { country: "Singapore", pop: 6.0, gdppc: 91000, growth: 4.4 },
    { country: "Thailand", pop: 71.7, gdppc: 7300, growth: 2.5 },
    { country: "Viet Nam", pop: 101.0, gdppc: 4700, growth: 7.1 }
  ];

  return {
    years: years,
    yearly: yearly,
    sectors: sectors,
    ageGroups: ageGroups,
    regions: regions,
    priceGroups: priceGroups,
    retailPrices: retailPrices,
    asean: asean,
    // Poverty incidence, percent of population (PSA): 2018, 2021, 2023.
    poverty: [{ year: 2018, rate: 16.7 }, { year: 2021, rate: 18.1 }, { year: 2023, rate: 15.5 }]
  };
})();
