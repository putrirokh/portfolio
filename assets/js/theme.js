/*
 * Theme toggle — the only JavaScript on this site.
 * Progressive enhancement: without it, every page is fully usable and
 * follows the system preference via `prefers-color-scheme`.
 * With it, visitors can override the system choice; the choice is remembered.
 */
(function () {
  "use strict";

  var KEY = "portfolio-theme";
  var btn = document.getElementById("theme-toggle");

  function stored() {
    try {
      var v = localStorage.getItem(KEY);
      return v === "light" || v === "dark" ? v : null;
    } catch (e) {
      return null;
    }
  }

  function systemTheme() {
    return window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function apply(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    if (btn) {
      btn.setAttribute("aria-pressed", String(theme === "dark"));
      btn.textContent = theme === "dark" ? "Light mode" : "Dark mode";
    }
  }

  apply(stored() || systemTheme());

  if (btn) {
    btn.addEventListener("click", function () {
      var next =
        document.documentElement.getAttribute("data-theme") === "dark"
          ? "light"
          : "dark";
      try {
        localStorage.setItem(KEY, next);
      } catch (e) {
        /* private mode or blocked storage: the choice just won't persist */
      }
      apply(next);
    });
  }
})();
