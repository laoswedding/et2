const navMenu = document.querySelector(".nav-menu");
const hamburger = document.querySelector(".hamburger");
const navLinks = document.querySelectorAll(".nav-link");

hamburger.addEventListener("click", () => {
  navMenu.classList.toggle("active");
  hamburger.classList.toggle("active");
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    navMenu.classList.remove("active");
    hamburger.classList.remove("active");
  });
});

/**
 * theme.js — Dark mode manager
 * Include this script on every page (ideally in <head> with defer, or just before </body>)
 *
 * Usage:
 *   - Reads/writes localStorage key "theme" ("light" | "dark")
 *   - Applies [data-theme="dark"] to <html> element
 *   - Respects the user's OS preference on first visit
 *   - Call ThemeToggle.init() once the DOM is ready
 */

const ThemeManager = (() => {
  const STORAGE_KEY = "theme";
  const DARK_CLASS = "dark"; // value used in data-theme attribute

  // Apply theme to <html> immediately (before DOM paints) to avoid flash
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
  }

  // Get stored preference, falling back to OS preference, then "light"
  function getPreference() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return stored;
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function setTheme(theme) {
    applyTheme(theme);
    localStorage.setItem(STORAGE_KEY, theme);
    updateThemedImages();
    // Update any toggle buttons on the page
    document
      .querySelectorAll("[data-theme-toggle]")
      .forEach((btn) => syncButton(btn, theme));
    // Fire a custom event so other scripts can react
    document.dispatchEvent(
      new CustomEvent("themechange", { detail: { theme } }),
    );
  }

  function toggle() {
    const current =
      document.documentElement.getAttribute("data-theme") || "light";
    setTheme(current === "dark" ? "light" : "dark");
  }

  function syncButton(btn, theme) {
    const isDark = theme === "dark";
    btn.setAttribute("aria-pressed", isDark);
    btn.setAttribute(
      "aria-label",
      isDark ? "Switch to light mode" : "Switch to dark mode",
    );
    // Update icon if you use the helper below
    const icon = btn.querySelector(".theme-icon");
    if (icon)
      icon.innerHTML = isDark
        ? `<i class="fa-solid fa-sun"></i>`
        : `<i class="fa-solid fa-moon"></i>`;
    // const label = btn.querySelector(".theme-label");
    // if (label) label.textContent = isDark ? "Light mode" : "Dark mode";
  }

  // Call once: wires up all [data-theme-toggle] buttons and applies saved theme
  function init() {
    const theme = getPreference();
    applyTheme(theme);
    updateThemedImages();

    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      syncButton(btn, theme);
      btn.addEventListener("click", toggle);
    });
  }

  // Run immediately to prevent flash of wrong theme
  // applyTheme(getPreference());

  return { init, toggle, setTheme, getPreference };
})();

// Auto-init when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", ThemeManager.init);
} else {
  ThemeManager.init();
}

function updateThemedImages() {
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";

  document.querySelectorAll("img[data-theme-src]").forEach((img) => {
    const base = img.getAttribute("data-theme-src"); // e.g. "../images/logo"
    const ext = img.getAttribute("data-theme-ext"); // e.g. "webp"
    img.src = isDark ? `${base}-dark.${ext}` : `${base}.${ext}`;
  });
}
// Handle dropdowns on mobile
// document.querySelectorAll(".navbar ul > li > a").forEach((link) => {
//   link.addEventListener("click", (e) => {
//     const parentLi = e.target.parentElement;
//     const hasDropdown = parentLi.querySelector("ul"); // check if <li> has a submenu

//     if (window.innerWidth <= 768 && hasDropdown) {
//       e.preventDefault(); // only stop navigation if this link has a dropdown
//       parentLi.classList.toggle("active");
//     }
//     // ✅ If no dropdown, normal navigation happens
//   });
// });