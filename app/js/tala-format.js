/* TalaStat 2 — number formatting helpers. Pure functions, no network. */
var TALA_FMT = (function () {
  function grouped(n, digits) {
    var v = Number(n);
    if (!isFinite(v)) return "—";
    return v.toLocaleString("en-US", {
      minimumFractionDigits: digits == null ? 0 : digits,
      maximumFractionDigits: digits == null ? 0 : digits
    });
  }

  function peso(n, digits) {
    return "₱" + grouped(n, digits);
  }

  function dollars(n, digits) {
    return "$" + grouped(n, digits);
  }

  function pct(n, digits) {
    return grouped(n, digits == null ? 1 : digits) + "%";
  }

  function millions(n) {
    return grouped(n, 1) + "M";
  }

  function signed(n, digits) {
    var v = Number(n);
    if (!isFinite(v)) return "—";
    return (v > 0 ? "+" : "") + grouped(v, digits == null ? 1 : digits);
  }

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  return {
    grouped: grouped,
    peso: peso,
    dollars: dollars,
    pct: pct,
    millions: millions,
    signed: signed,
    esc: esc
  };
})();
