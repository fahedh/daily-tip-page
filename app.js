(function () {
  // Footer year comes from the visitor's own clock, so it is never hard-coded.
  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  var tips = window.TIPS;
  var el = document.getElementById("tip");
  if (!el || !tips || !tips.length) {
    return;
  }
  // Runs on every opening and reload; the same tip may come up again.
  var index = Math.floor(Math.random() * tips.length);
  if (index >= tips.length) {
    index = tips.length - 1;
  }
  el.textContent = tips[index];
  el.setAttribute("data-tip-index", String(index));
  var countEl = document.getElementById("tip-count");
  if (countEl) {
    countEl.textContent = "Tip number " + (index + 1) + " of " + tips.length;
  }
})();
