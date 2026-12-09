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

  // Short in-memory history of the tips shown during this visit; nothing is saved or sent.
  var MAX_HISTORY = 50;
  var history = [];
  var position = -1;
  var previousButton = document.getElementById("previous-tip");

  function updatePrevious() {
    if (previousButton) {
      previousButton.disabled = position <= 0;
    }
  }

  function showNew(i) {
    // A new tip replaces anything "ahead" of the current spot after going back.
    history.length = position + 1;
    history.push(i);
    if (history.length > MAX_HISTORY) {
      history.shift();
    }
    position = history.length - 1;
    show(i);
    updatePrevious();
  }

  showNew(index);

  var button = document.getElementById("show-another");
  if (button) {
    button.addEventListener("click", function () {
      showNew(window.pickNextTipIndex(tips.length, index, Math.random));
    });
  }

  if (previousButton) {
    previousButton.addEventListener("click", function () {
      if (position > 0) {
        position -= 1;
        show(history[position]);
        updatePrevious();
      }
    });
  }
})();
