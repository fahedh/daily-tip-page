(function () {
  // Footer year comes from the visitor's own clock, so it is never hard-coded.
  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Weekday name comes from the visitor's own clock; nothing is sent anywhere.
  var dayEl = document.getElementById("day-of-week");
  if (dayEl) {
    dayEl.textContent = new Date().toLocaleDateString("en-US", { weekday: "long" });
  }

  var dateEl = document.getElementById("today-date");
  if (dateEl) {
    dateEl.textContent = new Date().toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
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
  var countEl = document.getElementById("tip-count");

  function show(i) {
    index = i;
    el.textContent = tips[i];
    el.setAttribute("data-tip-index", String(i));
    if (countEl) {
      countEl.textContent = "Tip " +(i + 1) + " of " + tips.length;
    }
  }

  show(index);

  var button = document.getElementById("show-another");
  if (button) {
    button.addEventListener("click", function () {
      show(window.pickNextTipIndex(tips.length, index, Math.random));
    });
  }
})();
