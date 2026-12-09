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
  var copyButton = document.getElementById("copy-tip");
  var copyTimer;
  var copyAttempt = 0;

  function show(i) {
    copyAttempt += 1;
    clearTimeout(copyTimer);
    if (copyButton) {
      copyButton.textContent = "Copy tip";
    }
    index = i;
    el.textContent = tips[i];
    el.setAttribute("data-tip-index", String(i));
    if (countEl) {
      countEl.textContent = "Tip " +(i + 1) + " of " + tips.length;
    }
  }

  show(index);

  function copyWithSelection(text) {
    var field = document.createElement("textarea");
    var previousFocus = document.activeElement;
    field.value = text;
    field.readOnly = true;
    field.tabIndex = -1;
    field.setAttribute("aria-hidden", "true");
    field.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;padding:0;border:0;opacity:0";
    document.body.appendChild(field);
    try {
      field.select();
      return document.execCommand("copy");
    } finally {
      field.remove();
      if (previousFocus) {
        previousFocus.focus({ preventScroll: true });
      }
    }
  }

  if (copyButton) {
    copyButton.addEventListener("click", async function () {
      var text = el.textContent;
      var attempt = ++copyAttempt;
      var copied = false;
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
          await navigator.clipboard.writeText(text);
          copied = true;
        }
      } catch {
        // Clipboard permission or secure-context support may be unavailable.
      }
      if (!copied) {
        try {
          copied = copyWithSelection(text);
        } catch {
          // Even if both copy methods are unavailable, the page remains usable.
        }
      }
      if (copied && attempt === copyAttempt) {
        clearTimeout(copyTimer);
        copyButton.textContent = "Copied";
        copyTimer = setTimeout(function () {
          copyButton.textContent = "Copy tip";
        }, 2000);
      }
    });
  }

  var button = document.getElementById("show-another");
  if (button) {
    button.addEventListener("click", function () {
      show(window.pickNextTipIndex(tips.length, index, Math.random));
    });
  }
})();
