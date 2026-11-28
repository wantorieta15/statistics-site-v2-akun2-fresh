/* TalaStat 2 — hash router. Every page is reached by a link; no page reloads. */
var TALA_ROUTER = (function () {
  var routes = {
    "": TALA_PAGES_A.dashboard,
    "economy": TALA_PAGES_A.economy,
    "population": TALA_PAGES_A.population,
    "labour": TALA_PAGES_A.labour,
    "regions": TALA_PAGES_B.regions,
    "prices": TALA_PAGES_B.prices,
    "compare": TALA_PAGES_B.compare,
    "calculators": TALA_PAGES_B.calculators
  };

  function currentRoute() {
    var h = window.location.hash || "#/";
    var r = h.replace(/^#\/?/, "").split("?")[0];
    return routes[r] ? r : "";
  }

  function render() {
    var route = currentRoute();
    var view = document.getElementById("view");
    view.innerHTML = routes[route]();
    var links = document.querySelectorAll("#mainnav a");
    for (var i = 0; i < links.length; i++) {
      links[i].classList.toggle("on", links[i].getAttribute("data-route") === route);
    }
    document.title = "TalaStat 2 — Philippine National Statistics Portal";
    window.scrollTo(0, 0);
    TALA_WIRING.afterRender(route);
  }

  function go() {
    render();
  }

  return { render: render, go: go, currentRoute: currentRoute };
})();
