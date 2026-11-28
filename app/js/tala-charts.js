/* TalaStat 2 — small SVG chart builders. Everything is drawn from the same
   arrays the tables use, so chart and table always agree. */
var TALA_CHARTS = (function () {
  var W = 640, H = 300, PAD_L = 52, PAD_R = 14, PAD_T = 16, PAD_B = 34;
  var TEAL = "#0b5563", AMBER = "#e8a020", RUST = "#b3402a", GREEN = "#1e7d4f";

  function niceTicks(min, max, count) {
    var span = max - min || 1;
    var step = span / count;
    var mag = Math.pow(10, Math.floor(Math.log10(step)));
    var norm = step / mag;
    var nice = norm < 1.5 ? 1 : norm < 3.5 ? 2 : norm < 7.5 ? 5 : 10;
    var s = nice * mag;
    var lo = Math.floor(min / s) * s;
    var out = [];
    for (var v = lo; v <= max + 1e-9; v += s) out.push(Math.round(v * 100) / 100);
    return { ticks: out, lo: lo, hi: out[out.length - 1] };
  }

  function axes(min, max) {
    var t = niceTicks(min, max, 4);
    var y = function (v) {
      return PAD_T + (1 - (v - t.lo) / (t.hi - t.lo || 1)) * (H - PAD_T - PAD_B);
    };
    var grid = t.ticks.map(function (tv) {
      return '<line x1="' + PAD_L + '" y1="' + y(tv).toFixed(1) + '" x2="' + (W - PAD_R) +
        '" y2="' + y(tv).toFixed(1) + '" stroke="#e3dcc9" stroke-width="1"/>' +
        '<text x="' + (PAD_L - 6) + '" y="' + (y(tv) + 4).toFixed(1) +
        '" text-anchor="end" font-size="11" fill="#46606b">' + tv + '</text>';
    }).join("");
    return { grid: grid, y: y, lo: t.lo, hi: t.hi };
  }

  function xPos(i, n) {
    return PAD_L + (i / Math.max(n - 1, 1)) * (W - PAD_L - PAD_R);
  }

  function lineChart(labels, values, opts) {
    opts = opts || {};
    var lo = Math.min.apply(null, values.concat([0]));
    var hi = Math.max.apply(null, values);
    if (opts.floor != null) lo = Math.min(lo, opts.floor);
    // Headroom so the value labels above the highest points are not clipped.
    var span = hi - lo || 1;
    var min = lo - span * 0.12;
    var max = hi + span * 0.22;
    var a = axes(min, max);
    var dataMin = Math.min.apply(null, values);
    var pts = values.map(function (v, i) {
      return xPos(i, values.length).toFixed(1) + "," + a.y(v).toFixed(1);
    }).join(" ");
    var dots = values.map(function (v, i) {
      // The lowest point gets its label below the dot, so it never collides
      // with the line or the axis below it.
      var ly = v === dataMin ? a.y(v) + 18 : a.y(v) - 9;
      return '<circle cx="' + xPos(i, values.length).toFixed(1) + '" cy="' + a.y(v).toFixed(1) +
        '" r="4" fill="' + (opts.color || TEAL) + '"/>' +
        '<text x="' + xPos(i, values.length).toFixed(1) + '" y="' + ly.toFixed(1) +
        '" text-anchor="middle" font-size="11" font-weight="700" fill="#17303a">' +
        (opts.label ? opts.label(v) : v) + '</text>';
    }).join("");
    var xs = labels.map(function (lb, i) {
      return '<text x="' + xPos(i, labels.length).toFixed(1) + '" y="' + (H - 10) +
        '" text-anchor="middle" font-size="11" fill="#46606b">' + lb + '</text>';
    }).join("");
    var zero = "";
    if (min < 0 && max > 0) {
      zero = '<line x1="' + PAD_L + '" y1="' + a.y(0).toFixed(1) + '" x2="' + (W - PAD_R) +
        '" y2="' + a.y(0).toFixed(1) + '" stroke="#b3402a" stroke-width="1.4" stroke-dasharray="4 3"/>';
    }
    return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' +
      (opts.title || "line chart") + '">' + a.grid + zero +
      '<polyline points="' + pts + '" fill="none" stroke="' + (opts.color || TEAL) +
      '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>' + dots + xs + '</svg>';
  }

  function barChart(labels, values, opts) {
    opts = opts || {};
    var lo = Math.min.apply(null, values.concat([0]));
    var hi = Math.max.apply(null, values);
    // Headroom so the value labels above the tallest bars are not clipped.
    var span = hi - lo || 1;
    var min = lo;
    var max = hi + span * 0.15;
    var a = axes(min, max);
    var slot = (W - PAD_L - PAD_R) / values.length;
    var bw = Math.min(46, slot * 0.62);
    var bars = values.map(function (v, i) {
      var x = xPos(i, values.length) - bw / 2;
      var yTop = a.y(Math.max(v, 0));
      var yBot = a.y(Math.min(v, 0));
      var h = Math.max(Math.abs(yBot - yTop), 1);
      var fill = (opts.highlight != null && i === opts.highlight) ? AMBER : (opts.color || TEAL);
      return '<rect x="' + x.toFixed(1) + '" y="' + yTop.toFixed(1) + '" width="' + bw.toFixed(1) +
        '" height="' + h.toFixed(1) + '" rx="3" fill="' + fill + '"/>' +
        '<text x="' + xPos(i, values.length).toFixed(1) + '" y="' + (yTop - 6).toFixed(1) +
        '" text-anchor="middle" font-size="11" font-weight="700" fill="#17303a">' +
        (opts.label ? opts.label(v) : v) + '</text>';
    }).join("");
    var xs = labels.map(function (lb, i) {
      return '<text x="' + xPos(i, labels.length).toFixed(1) + '" y="' + (H - 10) +
        '" text-anchor="middle" font-size="11" fill="#46606b">' + lb + '</text>';
    }).join("");
    return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' +
      (opts.title || "bar chart") + '">' + a.grid + bars + xs + '</svg>';
  }

  function hbarChart(labels, values, opts) {
    opts = opts || {};
    var max = Math.max.apply(null, values);
    var rowH = 34, top = 8, labelW = 150;
    var h = top + values.length * rowH + 8;
    var w = 640;
    var rows = values.map(function (v, i) {
      var y = top + i * rowH;
      var bw = Math.max(2, (v / (max || 1)) * (w - labelW - 64));
      var fill = (opts.highlight != null && i === opts.highlight) ? AMBER : (opts.color || TEAL);
      return '<text x="0" y="' + (y + 15) + '" font-size="12" fill="#17303a">' + labels[i] + '</text>' +
        '<rect x="' + labelW + '" y="' + y + '" width="' + bw.toFixed(1) + '" height="20" rx="3" fill="' + fill + '"/>' +
        '<text x="' + (labelW + bw + 6).toFixed(1) + '" y="' + (y + 15) + '" font-size="12" font-weight="700" fill="#17303a">' +
        (opts.label ? opts.label(v) : v) + '</text>';
    }).join("");
    return '<svg class="chart" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' +
      (opts.title || "horizontal bar chart") + '">' + rows + '</svg>';
  }

  function donut(parts, opts) {
    opts = opts || {};
    var cx = 110, cy = 110, r = 84, ir = 52;
    var total = parts.reduce(function (s, p) { return s + p.value; }, 0) || 1;
    var colors = opts.colors || [TEAL, AMBER, RUST, GREEN, "#7a6aa8", "#2a7f9e"];
    var start = -Math.PI / 2;
    var arcs = parts.map(function (p, i) {
      var frac = p.value / total;
      var a0 = start, a1 = start + frac * Math.PI * 2;
      start = a1;
      var large = (a1 - a0) > Math.PI ? 1 : 0;
      var x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
      var x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
      var xi1 = cx + ir * Math.cos(a1), yi1 = cy + ir * Math.sin(a1);
      var xi0 = cx + ir * Math.cos(a0), yi0 = cy + ir * Math.sin(a0);
      if (frac >= 0.999) {
        return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + colors[i % colors.length] + '" stroke-width="' + (r - ir) + '"/>';
      }
      return '<path d="M ' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' +
        x1.toFixed(1) + ' ' + y1.toFixed(1) + ' L ' + xi1.toFixed(1) + ' ' + yi1.toFixed(1) +
        ' A ' + ir + ' ' + ir + ' 0 ' + large + ' 0 ' + xi0.toFixed(1) + ' ' + yi0.toFixed(1) + ' Z" fill="' + colors[i % colors.length] + '"/>';
    }).join("");
    var legend = parts.map(function (p, i) {
      return '<div><i style="background:' + colors[i % colors.length] + '"></i>' + p.label + ' — <strong>' +
        (opts.label ? opts.label(p.value) : p.value) + '</strong></div>';
    }).join("");
    return '<div style="display:flex;flex-wrap:wrap;gap:14px;align-items:center">' +
      '<svg width="220" height="220" viewBox="0 0 220 220" role="img" aria-label="' +
      (opts.title || "donut chart") + '">' + arcs +
      '<text x="110" y="106" text-anchor="middle" font-size="22" font-weight="800" fill="#083e49">' +
      (opts.center || "") + '</text>' +
      '<text x="110" y="126" text-anchor="middle" font-size="11" fill="#46606b">' +
      (opts.centerSub || "") + '</text></svg>' +
      '<div class="legend" style="flex-direction:column;gap:6px">' + legend + '</div></div>';
  }

  return { line: lineChart, bars: barChart, hbars: hbarChart, donut: donut };
})();
