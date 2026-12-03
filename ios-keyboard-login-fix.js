(function () {
  "use strict";

  var root = document.documentElement;
  var viewport = window.visualViewport;
  var normalHeight = window.innerHeight;

  function updateLoginHeight() {
    var currentHeight = viewport ? Math.round(viewport.height) : window.innerHeight;
    var keyboardOpen = normalHeight - currentHeight > 130;

    root.style.setProperty("--login-height", currentHeight + "px");
    document.body.classList.toggle("ios-keyboard-open", keyboardOpen);

    if (!keyboardOpen) {
      normalHeight = Math.max(normalHeight, window.innerHeight);
    }
  }

  function restoreLogin() {
    [80, 300, 600].forEach(function (delay) {
      window.setTimeout(function () {
        window.scrollTo(0, 0);
        updateLoginHeight();
      }, delay);
    });
  }

  if (viewport) {
    viewport.addEventListener("resize", updateLoginHeight);
    viewport.addEventListener("scroll", updateLoginHeight);
  }

  window.addEventListener("resize", updateLoginHeight);
  window.addEventListener("orientationchange", restoreLogin);
  document.addEventListener("focusout", restoreLogin);

  updateLoginHeight();
})();
