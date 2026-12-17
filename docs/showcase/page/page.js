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
