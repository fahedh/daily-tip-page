(function (root) {
  // Returns an index from 0 to count-1 that differs from currentIndex.
  // random() must return a number from 0 up to but not including 1.
  // With fewer than 2 tips there is nothing else to pick, so currentIndex is returned.
  function pickNextTipIndex(count, currentIndex, random) {
    if (!(count >= 2)) {
      return currentIndex;
    }
    // Pick among the other (count - 1) positions, then skip over the current one.
    var pick = Math.floor(random() * (count - 1));
    if (pick < 0) {
      pick = 0;
    }
    if (pick > count - 2) {
      pick = count - 2;
    }
    if (pick >= currentIndex) {
      pick += 1;
    }
    return pick;
  }

  if (typeof window !== "undefined") {
    window.pickNextTipIndex = pickNextTipIndex;
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = pickNextTipIndex;
    module.exports.pickNextTipIndex = pickNextTipIndex;
  }
})();
