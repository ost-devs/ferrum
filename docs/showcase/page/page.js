// Shows the sections of the crate the selector names, or of every released crate (docs/showcase/plan.md: scripts
// only select, show and hide).
(function () {
  var pick = document.getElementById("crate");
  function show() {
    var c = pick.value;
    document.querySelectorAll("[data-crate]").forEach(function (s) {
      s.hidden = c !== "all" && s.getAttribute("data-crate") !== c;
    });
  }
  pick.addEventListener("change", show);
  show();
})();
// Shows, above a table wider than the screen, that it scrolls sideways (step 10, R13).
(function () {
  function mark() {
    document.querySelectorAll(".table-wrap").forEach(function (w) {
      w.classList.toggle("scrolls", w.scrollWidth > w.clientWidth + 1);
    });
  }
  window.addEventListener("resize", mark);
  document.addEventListener("toggle", mark, true);
  document.getElementById("crate").addEventListener("change", mark);
  mark();
})();
