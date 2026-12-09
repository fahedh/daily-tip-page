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

  // Share link: copies this page's address; nothing is sent anywhere.
  var shareEl = document.getElementById("share");
  if (shareEl) {
    var shareTimer = null;

    var copyText = function (text) {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        try {
          return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return false; });
        } catch (e) {
          // fall through to the older way
        }
      }
      var ok = false;
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.top = "0";
      area.style.left = "0";
      area.style.opacity = "0";
      document.body.appendChild(area);
      try {
        area.select();
        ok = document.execCommand("copy");
      } catch (e) {
        ok = false;
      }
      document.body.removeChild(area);
      return Promise.resolve(ok);
    };

    shareEl.addEventListener("click", function () {
      copyText(window.location.href).then(function (ok) {
        if (!ok) {
          return;
        }
        shareEl.textContent = "Link copied";
        // Pressing again restarts the two seconds.
        if (shareTimer !== null) {
          clearTimeout(shareTimer);
        }
        shareTimer = setTimeout(function () {
          shareEl.textContent = "Share";
          shareTimer = null;
        }, 2000);
      });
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
