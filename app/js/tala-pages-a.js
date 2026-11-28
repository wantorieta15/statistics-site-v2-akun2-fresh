/* TalaStat 2 — pages, first half: dashboard, economy, population, labour. */
var TALA_PAGES_A = (function () {
  var D = TALA_DATA, F = TALA_FMT, C = TALA_CHARTS;
  var Y = D.years;

  function head(title, lede) {
    return '<div class="page-head"><h1>' + title + '</h1><p class="lede">' + lede + '</p></div>';
  }

  function kpiCard(label, value, sub, delta) {
    return '<div class="card kpi"><div class="k-label">' + label + '</div>' +
      '<div class="k-value">' + value + '</div>' +
      '<div class="k-sub">' + sub + (delta ? ' <span class="k-delta">' + delta + '</span>' : '') + '</div></div>';
  }

  function yearTable(keys, heads) {
    var rows = Y.map(function (yr, i) {
      var cells = keys.map(function (k) {
        return '<td class="num">' + k.fmt(D.yearly[k.key][i]) + '</td>';
      }).join("");
      return '<tr><td><strong>' + yr + '</strong></td>' + cells + '</tr>';
    }).join("");
    var th = heads.map(function (h) { return '<th class="num">' + h + '</th>'; }).join("");
    return '<div class="tablewrap"><table><thead><tr><th>Year</th>' + th + '</tr></thead><tbody>' + rows + '</tbody></table></div>';
  }

  function dashboard() {
    var n = Y.length - 1;
    var top = D.regions.slice().sort(function (a, b) { return b.pop - a.pop; }).slice(0, 5);
    var topRows = top.map(function (r) {
      return '<tr><td>' + F.esc(r.name) + ' <span class="note">(' + r.code + ')</span></td>' +
        '<td class="num">' + F.millions(r.pop) + '</td><td class="num">' + F.peso(r.wage) + '/day</td></tr>';
    }).join("");
    var aseanTop = D.asean.slice().sort(function (a, b) { return b.growth - a.growth; }).slice(0, 4);
    var aseanRows = aseanTop.map(function (a) {
      var hl = a.country === "Philippines" ? ' class="hl"' : "";
      return '<tr' + hl + '><td>' + a.country + '</td><td class="num">' + F.pct(a.growth) + '</td></tr>';
    }).join("");
    return head("Philippines at a glance",
      "TalaStat 2 gathers the country's headline numbers in one place — growth, prices, people, work and the regions — from PSA, BSP and World Bank data, 2019–2024.") +
      '<div class="grid kpis">' +
      kpiCard("Population, 2024", "114.9M", "up from 108.3M in 2019", '<span class="up">+6.1% in 5 yrs</span>') +
      kpiCard("Real GDP growth, 2024", "5.6%", "third straight year at 5.6%+", '<span class="up">▲ steady</span>') +
      kpiCard("Inflation, 2024", "3.2%", "down from 6.0% in 2023", '<span class="up">▼ −2.8 pts</span>') +
      kpiCard("Unemployment, 2024", "3.8%", "lowest in the six-year series", '<span class="up">▼ −0.5 pts</span>') +
      '</div>' +
      '<div class="grid cols-2" style="margin-top:16px">' +
      '<section class="card"><h2>Real GDP growth, 2019–2024</h2>' +
      C.line(Y.map(String), D.yearly.gdpGrowth, { title: "Real GDP growth 2019 to 2024", color: "#0b5563", label: function (v) { return F.pct(v); } }) +
      '<p class="note">The 2020 collapse (−9.5%) was the pandemic recession; the rebound peaked at 7.6% in 2022.</p>' +
      '<p class="src">Source: PSA national accounts.</p></section>' +
      '<section class="card"><h2>Inflation, 2019–2024</h2>' +
      C.bars(Y.map(String), D.yearly.inflation, { title: "Average inflation 2019 to 2024", color: "#e8a020", label: function (v) { return F.pct(v); } }) +
      '<p class="note">Inflation peaked at 6.0% in 2023, then eased to 3.2% in 2024 — back inside the 2–4% target band.</p>' +
      '<p class="src">Source: PSA consumer price index.</p></section>' +
      '</div>' +
      '<div class="grid cols-2" style="margin-top:16px">' +
      '<section class="card"><h2>Biggest regions <span class="pill">2020 census</span></h2>' +
      '<div class="tablewrap"><table><thead><tr><th>Region</th><th class="num">Population</th><th class="num">Min. wage</th></tr></thead><tbody>' + topRows + '</tbody></table></div>' +
      '<p style="margin-top:10px"><a href="#/regions">See all 17 regions →</a></p></section>' +
      '<section class="card"><h2>Fastest-growing ASEAN economies, 2024</h2>' +
      '<div class="tablewrap"><table><thead><tr><th>Country</th><th class="num">Real growth</th></tr></thead><tbody>' + aseanRows + '</tbody></table></div>' +
      '<p style="margin-top:10px"><a href="#/compare">Compare all 10 ASEAN members →</a></p>' +
      '<p class="note">Remittances from overseas Filipinos reached $34.5B in 2024 — <a href="#/calculators">try the remittance calculator</a>.</p></section>' +
      '</div>';
  }

  function economy() {
    var sel = Y.map(function (yr) {
      return '<option value="' + yr + '"' + (yr === 2024 ? " selected" : "") + '>' + yr + '</option>';
    }).join("");
    return head("Economy",
      "Output, growth and money sent home. Pick a year to see its headline figures, or switch the chart between a line and bars.") +
      '<div class="controls"><label for="yr-pick">Year:</label>' +
      '<select id="yr-pick">' + sel + '</select>' +
      '<span class="seg" role="group" aria-label="Chart style">' +
      '<button type="button" id="tog-line" class="on">Line</button>' +
      '<button type="button" id="tog-bar">Bars</button></span></div>' +
      '<div class="grid kpis" id="yr-kpis"></div>' +
      '<div class="grid cols-2" style="margin-top:16px">' +
      '<section class="card"><h2>Real GDP growth</h2><div id="growth-chart"></div>' +
      '<p class="src">Source: PSA national accounts.</p></section>' +
      '<section class="card"><h2>Nominal GDP, ₱ trillion</h2>' +
      C.bars(Y.map(String), D.yearly.gdpNominal, { title: "Nominal GDP 2019 to 2024", label: function (v) { return v.toFixed(2); } }) +
      '<p class="note">Nominal GDP rose from ₱19.52 trillion in 2019 to ₱26.44 trillion in 2024.</p>' +
      '<p class="src">Source: PSA national accounts.</p></section>' +
      '</div>' +
      '<section class="card" style="margin-top:16px"><h2>Remittances from overseas Filipinos, $ billion</h2>' +
      C.line(Y.map(String), D.yearly.remittance, { title: "Personal remittances 2019 to 2024", color: "#1e7d4f", label: function (v) { return "$" + v.toFixed(1) + "B"; } }) +
      '<p class="note">Personal remittances dipped only slightly in 2020 ($29.9B) and have risen every year since, reaching $34.5B in 2024.</p>' +
      '<p class="src">Source: Bangko Sentral ng Pilipinas.</p></section>' +
      '<section class="card" style="margin-top:16px"><h2>Year by year</h2>' +
      yearTable(
        [{ key: "gdpGrowth", fmt: function (v) { return F.pct(v); } },
         { key: "gdpNominal", fmt: function (v) { return "₱" + v.toFixed(2) + "T"; } },
         { key: "inflation", fmt: function (v) { return F.pct(v); } },
         { key: "remittance", fmt: function (v) { return "$" + v.toFixed(1) + "B"; } }],
        ["GDP growth", "Nominal GDP", "Inflation", "Remittances"]) +
      '<p class="src">Sources: PSA, BSP.</p></section>';
  }

  function population() {
    var total2020 = D.regions.reduce(function (s, r) { return s + r.pop; }, 0);
    var top8 = D.regions.slice().sort(function (a, b) { return b.pop - a.pop; }).slice(0, 8);
    return head("Population",
      "114.9 million people in 2024, up from 108.3 million in 2019. The population is young — almost three in ten Filipinos are under 15.") +
      '<div class="grid kpis">' +
      kpiCard("Population, 2024", "114.9M", "PSA mid-year estimate", '<span class="up">+1.5% a year</span>') +
      kpiCard("Population, 2019", "108.3M", "start of the series", "") +
      kpiCard("Share under 15", "28.9%", "of the 2024 population", "") +
      kpiCard("Regions", "17", "2020 census total " + F.millions(total2020), "") +
      '</div>' +
      '<div class="grid cols-2" style="margin-top:16px">' +
      '<section class="card"><h2>Population, 2019–2024</h2>' +
      C.line(Y.map(String), D.yearly.population, { title: "Population 2019 to 2024", label: function (v) { return v.toFixed(1) + "M"; } }) +
      '<p class="src">Source: PSA population projections.</p></section>' +
      '<section class="card"><h2>Age structure, 2024</h2>' +
      C.donut(D.ageGroups.map(function (g) { return { label: g.label, value: g.share }; }),
        { title: "Age structure 2024", center: "114.9M", centerSub: "people, 2024", label: function (v) { return F.pct(v); } }) +
      '<p class="note">A young population: the working-age group (15–64) is about two-thirds of the total.</p>' +
      '<p class="src">Source: PSA.</p></section>' +
      '</div>' +
      '<section class="card" style="margin-top:16px"><h2>Largest regions, 2020 census</h2>' +
      C.hbars(top8.map(function (r) { return r.name; }), top8.map(function (r) { return r.pop; }),
        { title: "Largest regions by population", label: function (v) { return F.millions(v); } }) +
      '<p class="note">CALABARZON is the most populous region (16.2M), ahead of Metro Manila (13.5M). ' +
      '<a href="#/regions">Full table of all 17 regions →</a></p>' +
      '<p class="src">Source: PSA 2020 census.</p></section>';
  }

  function labour() {
    function sectorRow(yr) {
      var s = D.sectors[yr];
      return '<tr><td><strong>' + yr + '</strong></td><td class="num">' + F.pct(s.Services) + '</td>' +
        '<td class="num">' + F.pct(s.Industry) + '</td><td class="num">' + F.pct(s.Agriculture) + '</td></tr>';
    }
    var wage8 = D.regions.slice().sort(function (a, b) { return b.wage - a.wage; }).slice(0, 8);
    var wageRows = wage8.map(function (r) {
      return '<tr><td>' + F.esc(r.name) + '</td><td class="num">' + F.peso(r.wage) + '</td></tr>';
    }).join("");
    return head("Labour",
      "Unemployment fell to 3.8% in 2024, the lowest in this six-year series. Six in ten employed Filipinos work in services.") +
      '<div class="grid kpis">' +
      kpiCard("Unemployment, 2024", "3.8%", "down from 10.3% in 2020", '<span class="up">▼ −6.5 pts</span>') +
      kpiCard("Services share, 2024", "60.1%", "of employed persons", "") +
      kpiCard("Underemployment, 2024", "11.9%", "want more hours or work", "") +
      kpiCard("Top daily min. wage", "₱645", "Metro Manila, 2024", "") +
      '</div>' +
      '<div class="grid cols-2" style="margin-top:16px">' +
      '<section class="card"><h2>Unemployment rate, 2019–2024</h2>' +
      C.line(Y.map(String), D.yearly.jobless, { title: "Unemployment rate 2019 to 2024", color: "#b3402a", label: function (v) { return F.pct(v); } }) +
      '<p class="note">The pandemic pushed joblessness to 10.3% in 2020. It has fallen every year since.</p>' +
      '<p class="src">Source: PSA labour force survey.</p></section>' +
      '<section class="card"><h2>Where Filipinos work, 2024</h2>' +
      C.donut([{ label: "Services", value: 60.1 }, { label: "Agriculture", value: 21.0 }, { label: "Industry", value: 18.9 }],
        { title: "Employment by sector 2024", center: "100%", centerSub: "of employed", label: function (v) { return F.pct(v); } }) +
      '<p class="note">Services gained share from 57.6% in 2019 as agriculture shrank from 23.3%.</p>' +
      '<p class="src">Source: PSA labour force survey.</p></section>' +
      '</div>' +
      '<div class="grid cols-2" style="margin-top:16px">' +
      '<section class="card"><h2>Employment by sector</h2>' +
      '<div class="tablewrap"><table><thead><tr><th>Year</th><th class="num">Services</th><th class="num">Industry</th><th class="num">Agriculture</th></tr></thead><tbody>' +
      sectorRow(2019) + sectorRow(2024) + '</tbody></table></div>' +
      '<p class="src">Source: PSA.</p></section>' +
      '<section class="card"><h2>Highest daily minimum wages, 2024</h2>' +
      '<div class="tablewrap"><table><thead><tr><th>Region</th><th class="num">Non-agriculture</th></tr></thead><tbody>' + wageRows + '</tbody></table></div>' +
      '<p class="note">Wages vary widely: ₱645 a day in Metro Manila against ₱361 in BARMM. <a href="#/regions">All 17 regions →</a></p></section>' +
      '</div>';
  }

  return { dashboard: dashboard, economy: economy, population: population, labour: labour, head: head, kpiCard: kpiCard };
})();
