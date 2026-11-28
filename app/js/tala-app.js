/* TalaStat 2 — boot + wiring for the controls on each page.
   All computation is local: no fetch, no cookies, no storage. */
var TALA_WIRING = (function () {
  var D = TALA_DATA, F = TALA_FMT, C = TALA_CHARTS;

  function $(id) { return document.getElementById(id); }

  function numVal(id, fallback) {
    var el = $(id);
    if (!el) return fallback;
    var v = parseFloat(el.value);
    return isFinite(v) ? v : fallback;
  }

  /* --- economy: year picker + line/bar toggle --- */
  function wireEconomy() {
    var pick = $("yr-pick");
    var chartBox = $("growth-chart");
    var kpis = $("yr-kpis");
    var mode = "line";
    if (!pick || !chartBox || !kpis) return;

    function paintYear() {
      var idx = Math.max(0, D.years.indexOf(parseInt(pick.value, 10)));
      var yr = D.years[idx];
      var prev = idx > 0 ? idx - 1 : null;
      function delta(key, fmt) {
        if (prev == null) return "";
        var d = D.yearly[key][idx] - D.yearly[key][prev];
        var cls = d >= 0 ? "up" : "down";
        var sign = d >= 0 ? "+" : "";
        return '<span class="' + cls + '">' + sign + fmt(d) + " vs " + D.years[prev] + "</span>";
      }
      kpis.innerHTML =
        kpi("GDP growth, " + yr, F.pct(D.yearly.gdpGrowth[idx]), "real, year on year", delta("gdpGrowth", function (d) { return d.toFixed(1) + " pts"; })) +
        kpi("Nominal GDP, " + yr, "₱" + D.yearly.gdpNominal[idx].toFixed(2) + "T", "trillion pesos", delta("gdpNominal", function (d) { return "₱" + d.toFixed(2) + "T"; })) +
        kpi("Inflation, " + yr, F.pct(D.yearly.inflation[idx]), "average for the year", delta("inflation", function (d) { return d.toFixed(1) + " pts"; })) +
        kpi("Remittances, " + yr, "$" + D.yearly.remittance[idx].toFixed(1) + "B", "personal remittances", delta("remittance", function (d) { return "$" + d.toFixed(1) + "B"; }));
    }

    function kpi(label, value, sub, deltaHtml) {
      return '<div class="card kpi"><div class="k-label">' + label + '</div>' +
        '<div class="k-value">' + value + '</div>' +
        '<div class="k-sub">' + sub + " " + (deltaHtml || "") + "</div></div>";
    }

    function paintChart() {
      var labels = D.years.map(String);
      var values = D.yearly.gdpGrowth;
      var opts = { title: "Real GDP growth 2019 to 2024", label: function (v) { return F.pct(v); } };
      chartBox.innerHTML = mode === "line"
        ? C.line(labels, values, opts)
        : C.bars(labels, values, opts);
    }

    pick.addEventListener("change", paintYear);
    var bLine = $("tog-line"), bBar = $("tog-bar");
    if (bLine && bBar) {
      bLine.addEventListener("click", function () { mode = "line"; bLine.classList.add("on"); bBar.classList.remove("on"); paintChart(); });
      bBar.addEventListener("click", function () { mode = "bar"; bBar.classList.add("on"); bLine.classList.remove("on"); paintChart(); });
    }
    paintYear();
    paintChart();
  }

  /* --- regions: sort, island filter, search, CSV download --- */
  function wireRegions() {
    var tableBox = $("region-table");
    var search = $("rg-search");
    var csvBtn = $("rg-csv");
    if (!tableBox) return;

    function repaintTable() {
      tableBox.innerHTML = TALA_PAGES_B.regionTableHtml();
      bindSorts();
    }

    function bindSorts() {
      var heads = tableBox.querySelectorAll("th[data-rkey]");
      for (var i = 0; i < heads.length; i++) {
        heads[i].addEventListener("click", function () {
          var key = this.getAttribute("data-rkey");
          var st = TALA_PAGES_B.regionState;
          if (st.sortKey === key) st.sortDir = -st.sortDir;
          else { st.sortKey = key; st.sortDir = key === "name" || key === "code" || key === "island" ? 1 : -1; }
          repaintTable();
        });
      }
    }

    var isleBtns = document.querySelectorAll("[data-isle]");
    for (var j = 0; j < isleBtns.length; j++) {
      isleBtns[j].addEventListener("click", function () {
        TALA_PAGES_B.regionState.island = this.getAttribute("data-isle");
        var all = document.querySelectorAll("[data-isle]");
        for (var k = 0; k < all.length; k++) all[k].classList.toggle("on", all[k] === this);
        repaintTable();
      });
    }
    if (search) {
      search.addEventListener("input", function () {
        TALA_PAGES_B.regionState.query = search.value.trim();
        var rows = $("region-rows");
        if (rows) rows.innerHTML = TALA_PAGES_B.regionRows();
      });
    }
    if (csvBtn) {
      csvBtn.addEventListener("click", function () {
        var lines = ["Code,Region,Island,Population (millions),Share (%),Min wage (PHP/day)"];
        var total = D.regions.reduce(function (s, r) { return s + r.pop; }, 0);
        D.regions.forEach(function (r) {
          lines.push([r.code, '"' + r.name + '"', r.island, r.pop.toFixed(2),
            (r.pop / total * 100).toFixed(1), r.wage].join(","));
        });
        var blob = new Blob([lines.join("\n")], { type: "text/csv" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "talastat-regions-2020.csv";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
      });
    }
    bindSorts();
  }

  /* --- compare: sortable ASEAN table --- */
  function wireCompare() {
    var heads = document.querySelectorAll("th[data-akey]");
    for (var i = 0; i < heads.length; i++) {
      heads[i].addEventListener("click", function () {
        var key = this.getAttribute("data-akey");
        var st = TALA_PAGES_B.aseanState;
        if (st.sortKey === key) st.sortDir = -st.sortDir;
        else { st.sortKey = key; st.sortDir = key === "country" ? 1 : -1; }
        var rows = $("asean-rows");
        if (!rows) return;
        var page = TALA_PAGES_B.compare();
        var tmp = document.createElement("div");
        tmp.innerHTML = page;
        var fresh = tmp.querySelector("#asean-rows");
        var freshHead = tmp.querySelector("thead");
        rows.innerHTML = fresh.innerHTML;
        var thead = document.querySelector("#view thead");
        if (thead && freshHead) thead.innerHTML = freshHead.innerHTML;
        wireCompare();
      });
    }
  }

  /* --- calculators: live recompute --- */
  function wireCalculators() {
    var infA = $("inf-amount"), infF = $("inf-from"), infT = $("inf-to");
    var grP = $("gr-principal"), grR = $("gr-rate"), grY = $("gr-years");
    var rmU = $("rm-usd"), rmR = $("rm-rate");
    if (!infA || !grP || !rmU) return;

    function paintInflation() {
      var amt = numVal("inf-amount", 1000);
      var from = parseInt(infF.value, 10), to = parseInt(infT.value, 10);
      var iFrom = D.years.indexOf(from), iTo = D.years.indexOf(to);
      if (iFrom < 0 || iTo < 0) return;
      var ratio = D.yearly.cpi[iTo] / D.yearly.cpi[iFrom];
      var out = Math.round(amt * ratio);
      $("inf-out").textContent = F.peso(out);
      $("inf-note").textContent = F.peso(amt) + " in " + from + " has the buying power of " +
        F.peso(out) + " in " + to + " (CPI " + D.yearly.cpi[iFrom] + " → " + D.yearly.cpi[iTo] + ").";
    }

    function paintGrowth() {
      var p = numVal("gr-principal", 100000);
      var r = numVal("gr-rate", 5.6);
      var y = numVal("gr-years", 10);
      var out = Math.round(p * Math.pow(1 + r / 100, y));
      $("gr-out").textContent = F.peso(out);
      $("gr-note").textContent = F.peso(p) + " growing at " + r + "% a year becomes " +
        F.peso(out) + " after " + y + " years.";
    }

    function paintRemit() {
      var u = numVal("rm-usd", 500);
      var r = numVal("rm-rate", 58);
      var out = Math.round(u * r);
      $("rm-out").textContent = F.peso(out);
      $("rm-note").textContent = F.dollars(u) + " at ₱" + r + " per dollar is " + F.peso(out) + ".";
    }

    [infA, infF, infT].forEach(function (el) { el.addEventListener("input", paintInflation); el.addEventListener("change", paintInflation); });
    [grP, grR, grY].forEach(function (el) { el.addEventListener("input", paintGrowth); });
    [rmU, rmR].forEach(function (el) { el.addEventListener("input", paintRemit); });
    paintInflation();
    paintGrowth();
    paintRemit();
  }

  function afterRender(route) {
    if (route === "economy") wireEconomy();
    else if (route === "regions") wireRegions();
    else if (route === "compare") wireCompare();
    else if (route === "calculators") wireCalculators();
  }

  return { afterRender: afterRender };
})();

document.addEventListener("DOMContentLoaded", function () {
  TALA_ROUTER.render();
  window.addEventListener("hashchange", TALA_ROUTER.go);
});
