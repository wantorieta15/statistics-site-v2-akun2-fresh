/* TalaStat 2 — pages, second half: regions, prices, ASEAN compare, calculators. */
var TALA_PAGES_B = (function () {
  var D = TALA_DATA, F = TALA_FMT, C = TALA_CHARTS;
  var Y = D.years;
  var head = TALA_PAGES_A.head, kpiCard = TALA_PAGES_A.kpiCard;

  var regionState = { sortKey: "pop", sortDir: -1, island: "All", query: "" };
  var aseanState = { sortKey: "growth", sortDir: -1 };

  function regionRows() {
    var list = D.regions.filter(function (r) {
      if (regionState.island !== "All" && r.island !== regionState.island) return false;
      if (regionState.query) {
        var q = regionState.query.toLowerCase();
        if (r.name.toLowerCase().indexOf(q) === -1 && r.code.toLowerCase().indexOf(q) === -1) return false;
      }
      return true;
    });
    var k = regionState.sortKey, d = regionState.sortDir;
    list.sort(function (a, b) {
      var av = a[k], bv = b[k];
      if (typeof av === "string") return d * av.localeCompare(bv);
      return d * (av - bv);
    });
    var total = D.regions.reduce(function (s, r) { return s + r.pop; }, 0);
    return list.map(function (r) {
      return '<tr><td><strong>' + r.code + '</strong></td><td>' + F.esc(r.name) + '</td><td>' + r.island + '</td>' +
        '<td class="num">' + F.millions(r.pop) + '</td><td class="num">' + F.pct(r.pop / total * 100) + '</td>' +
        '<td class="num">' + F.peso(r.wage) + '</td></tr>';
    }).join("");
  }

  function regionTableHtml() {
    function th(label, key, cls) {
      var arrow = regionState.sortKey === key ? (regionState.sortDir === 1 ? " ▲" : " ▼") : "";
      return '<th class="sortable ' + (cls || "") + '" data-rkey="' + key + '">' + label + arrow + '</th>';
    }
    return '<div class="tablewrap"><table><thead><tr>' +
      th("Code", "code") + th("Region", "name") + th("Island", "island") +
      th("Population", "pop", "num") + '<th class="num">Share</th>' + th("Min. wage", "wage", "num") +
      '</tr></thead><tbody id="region-rows">' + regionRows() + '</tbody></table></div>';
  }

  function regions() {
    var total = D.regions.reduce(function (s, r) { return s + r.pop; }, 0);
    var top = D.regions.slice().sort(function (a, b) { return b.pop - a.pop; }).slice(0, 6);
    var isleBtns = ["All", "Luzon", "Visayas", "Mindanao"].map(function (g) {
      return '<button type="button" data-isle="' + g + '"' + (regionState.island === g ? ' class="on"' : "") + '>' + g + '</button>';
    }).join("");
    return head("Regions",
      "All 17 regions, 2020 census. Sort any column, filter by island group, search by name — or download the table as a CSV file.") +
      '<div class="grid kpis">' +
      kpiCard("Regions", "17", "8 Luzon · 3 Visayas · 6 Mindanao", "") +
      kpiCard("Census total", F.millions(total), "sum of the 17 regions", "") +
      kpiCard("Most populous", "CALABARZON", "16.2 million people", "") +
      kpiCard("Least populous", "CAR", "1.8 million people", "") +
      '</div>' +
      '<section class="card" style="margin-top:16px"><h2>Population by region</h2>' +
      C.hbars(top.map(function (r) { return r.name; }), top.map(function (r) { return r.pop; }),
        { title: "Largest regions", label: function (v) { return F.millions(v); } }) +
      '<p class="src">Source: PSA 2020 census.</p></section>' +
      '<section class="card" style="margin-top:16px"><h2>All regions</h2>' +
      '<div class="controls"><label for="rg-search">Search:</label>' +
      '<input type="text" id="rg-search" placeholder="e.g. Visayas, Davao…" value="' + F.esc(regionState.query) + '">' +
      '<span class="seg" role="group" aria-label="Island group">' + isleBtns + '</span>' +
      '<button type="button" id="rg-csv" class="ghost">Download CSV</button></div>' +
      '<div id="region-table">' + regionTableHtml() + '</div>' +
      '<p class="note">Population: PSA 2020 census, millions. Share: region share of the national census total. ' +
      'Minimum wage: daily rate for non-agriculture, 2024, pesos.</p></section>';
  }

  function prices() {
    var priceRows = D.retailPrices.map(function (p) {
      var chg = (p.p2024 - p.p2019) / p.p2019 * 100;
      return '<tr><td>' + p.item + '</td><td class="num">' + F.peso(p.p2019, 2) + '</td>' +
        '<td class="num">' + F.peso(p.p2024, 2) + '</td><td class="num">' + F.signed(chg) + '%</td></tr>';
    }).join("");
    return head("Prices",
      "What things cost, and how fast prices rise. Headline inflation eased to 3.2% in 2024, but food prices are still well above 2019 levels.") +
      '<div class="grid kpis">' +
      kpiCard("Inflation, 2024", "3.2%", "average for the year", '<span class="up">▼ from 6.0%</span>') +
      kpiCard("CPI, 2024", "126.5", "2018 = 100; 102.5 in 2019", "") +
      kpiCard("Food inflation, 2024", "4.5%", "fastest major group after restaurants", "") +
      kpiCard("Rice, regular milled", "₱50.20/kg", "was ₱38.50 in 2019 (+30%)", "") +
      '</div>' +
      '<div class="grid cols-2" style="margin-top:16px">' +
      '<section class="card"><h2>Consumer price index, 2019–2024</h2>' +
      C.line(Y.map(String), D.yearly.cpi, { title: "Consumer price index 2019 to 2024", color: "#b3402a", label: function (v) { return v.toFixed(1); } }) +
      '<p class="note">The CPI (2018 = 100) rose from 102.5 in 2019 to 126.5 in 2024 — prices up 23.4% in five years.</p>' +
      '<p class="src">Source: PSA consumer price index.</p></section>' +
      '<section class="card"><h2>Inflation by group, 2024</h2>' +
      C.hbars(D.priceGroups.map(function (g) { return g.group; }), D.priceGroups.map(function (g) { return g.rate; }),
        { title: "Inflation by commodity group 2024", color: "#e8a020", label: function (v) { return F.pct(v); } }) +
      '<p class="src">Source: PSA CPI by commodity group.</p></section>' +
      '</div>' +
      '<section class="card" style="margin-top:16px"><h2>Average retail prices</h2>' +
      '<div class="tablewrap"><table><thead><tr><th>Item</th><th class="num">2019</th><th class="num">2024</th><th class="num">Change</th></tr></thead><tbody>' +
      priceRows + '</tbody></table></div>' +
      '<p class="note">Pork rose the most of the staples shown (+49%), followed by sugar (+65%) and cooking oil (+58%). ' +
      '<a href="#/calculators">See what ₱1,000 from 2019 buys today →</a></p>' +
      '<p class="src">Source: PSA price monitoring, national averages.</p></section>';
  }

  function aseanRows() {
    var list = D.asean.slice();
    var k = aseanState.sortKey, d = aseanState.sortDir;
    list.sort(function (a, b) {
      var av = a[k], bv = b[k];
      if (typeof av === "string") return d * av.localeCompare(bv);
      return d * (av - bv);
    });
    return list.map(function (a) {
      var hl = a.country === "Philippines" ? ' class="hl"' : "";
      return '<tr' + hl + '><td>' + a.country + '</td><td class="num">' + F.millions(a.pop) + '</td>' +
        '<td class="num">' + F.dollars(a.gdppc) + '</td><td class="num">' + F.pct(a.growth) + '</td></tr>';
    }).join("");
  }

  function compare() {
    function th(label, key, cls) {
      var arrow = aseanState.sortKey === key ? (aseanState.sortDir === 1 ? " ▲" : " ▼") : "";
      return '<th class="sortable ' + (cls || "") + '" data-akey="' + key + '">' + label + arrow + '</th>';
    }
    var growthSorted = D.asean.slice().sort(function (a, b) { return b.growth - a.growth; });
    var phRank = growthSorted.findIndex(function (a) { return a.country === "Philippines"; }) + 1;
    return head("ASEAN compare",
      "The Philippines against its nine ASEAN neighbours in 2024. Second-largest population in the bloc, third-fastest growth — but GDP per person still trails most neighbours. Click any column header to sort.") +
      '<div class="grid kpis">' +
      kpiCard("PH growth rank", "#" + phRank + " of 10", "5.6% real growth in 2024", "") +
      kpiCard("PH population rank", "#2 of 10", "114.9M, behind Indonesia only", "") +
      kpiCard("Fastest growth", "Viet Nam 7.1%", "followed by the Philippines 5.6%", "") +
      kpiCard("Richest per person", "Singapore", "$91,000 GDP per capita", "") +
      '</div>' +
      '<section class="card" style="margin-top:16px"><h2>Real GDP growth, 2024</h2>' +
      C.hbars(growthSorted.map(function (a) { return a.country; }), growthSorted.map(function (a) { return a.growth; }),
        { title: "ASEAN real GDP growth 2024", highlight: growthSorted.findIndex(function (a) { return a.country === "Philippines"; }), label: function (v) { return F.pct(v); } }) +
      '<p class="note">The Philippines is highlighted in amber. Viet Nam leads at 7.1%; Thailand trails at 2.5%.</p>' +
      '<p class="src">Source: World Bank / national statistics, 2024.</p></section>' +
      '<section class="card" style="margin-top:16px"><h2>All ten members</h2>' +
      '<div class="tablewrap"><table><thead><tr>' + th("Country", "country") + th("Population", "pop", "num") +
      th("GDP per capita", "gdppc", "num") + th("Growth", "growth", "num") +
      '</tr></thead><tbody id="asean-rows">' + aseanRows() + '</tbody></table></div>' +
      '<p class="note">Population in millions; GDP per capita in US dollars; growth is real GDP growth, percent. ' +
      'The Philippines row is highlighted.</p>' +
      '<p class="src">Source: World Bank, 2024.</p></section>';
  }

  function calculators() {
    var yOpts = function (sel) {
      return Y.map(function (yr) {
        return '<option value="' + yr + '"' + (yr === sel ? " selected" : "") + '>' + yr + '</option>';
      }).join("");
    };
    return head("Calculators",
      "Three tools that actually compute, using the same CPI, growth and exchange figures shown elsewhere on this site. Change any number and the answer updates.") +
      '<div class="grid cols-3">' +
      '<section class="card calc"><h2>💸 Inflation calculator</h2>' +
      '<p class="note">What is money from one year worth in another?</p>' +
      '<label for="inf-amount">Amount (₱)</label><input type="number" id="inf-amount" value="1000" min="1" step="1">' +
      '<label for="inf-from">From year</label><select id="inf-from">' + yOpts(2019) + '</select>' +
      '<label for="inf-to">To year</label><select id="inf-to">' + yOpts(2024) + '</select>' +
      '<div class="calc-result"><div class="big" id="inf-out">₱1,234</div>' +
      '<div id="inf-note">₱1,000 in 2019 has the buying power of ₱1,234 in 2024.</div>' +
      '<div class="formula">CPI 2019 = 102.5 · CPI 2024 = 126.5 · result = amount × 126.5 ÷ 102.5</div></div></section>' +
      '<section class="card calc"><h2>📈 Growth calculator</h2>' +
      '<p class="note">Compound growth — savings, GDP or an investment.</p>' +
      '<label for="gr-principal">Starting amount (₱)</label><input type="number" id="gr-principal" value="100000" min="1" step="1">' +
      '<label for="gr-rate">Growth rate (% per year)</label><input type="number" id="gr-rate" value="5.6" min="0" step="0.1">' +
      '<label for="gr-years">Years</label><input type="number" id="gr-years" value="10" min="1" max="50" step="1">' +
      '<div class="calc-result"><div class="big" id="gr-out">₱172,440</div>' +
      '<div id="gr-note">₱100,000 growing at 5.6% a year becomes ₱172,440 after 10 years.</div>' +
      '<div class="formula">result = principal × (1 + rate ÷ 100) ^ years</div></div></section>' +
      '<section class="card calc"><h2>✈️ Remittance calculator</h2>' +
      '<p class="note">Dollars sent home, in pesos.</p>' +
      '<label for="rm-usd">Amount (US$)</label><input type="number" id="rm-usd" value="500" min="1" step="1">' +
      '<label for="rm-rate">Exchange rate (₱ per $1)</label><input type="number" id="rm-rate" value="58" min="1" step="0.5">' +
      '<div class="calc-result"><div class="big" id="rm-out">₱29,000</div>' +
      '<div id="rm-note">$500 at ₱58 per dollar is ₱29,000.</div>' +
      '<div class="formula">result = dollars × rate · 2024 average ≈ ₱58 per $1</div></div></section>' +
      '</div>' +
      '<section class="card" style="margin-top:16px"><h2>How the answers are checked</h2>' +
      '<p>Inflation: ₱1,000 in 2019 → <strong>₱1,234</strong> in 2024 (CPI 102.5 → 126.5). ' +
      'Growth: ₱100,000 at 5.6% for 10 years → <strong>₱172,440</strong> (1.056¹⁰ = 1.7244). ' +
      'Remittance: $500 × ₱58 → <strong>₱29,000</strong>. ' +
      'The calculators recompute live from these same figures — try changing the years, the rate or the amount.</p>' +
      '<p class="src">Sources: PSA CPI; PSA national accounts (5.6% growth, 2024); BSP remittance data.</p></section>';
  }

  return {
    regions: regions, prices: prices, compare: compare, calculators: calculators,
    regionState: regionState, aseanState: aseanState,
    regionRows: regionRows, regionTableHtml: regionTableHtml, aseanRows: aseanRows
  };
})();
