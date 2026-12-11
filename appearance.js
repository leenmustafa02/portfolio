(() => {
  const DARK = "dark";
  const LIGHT = "light";
  const key = "lm-color-theme";
  const root = document.documentElement;
  const system = window.matchMedia("(prefers-color-scheme: dark)");
  let preferred;

  try {
    preferred = localStorage.getItem(key);
  } catch {
    // The theme can still change in this tab when storage is unavailable.
  }

  const updateTheme = (toggle) => {
    const theme = preferred === DARK || preferred === LIGHT
      ? preferred
      : system.matches ? DARK : LIGHT;
    root.dataset.theme = theme;
    toggle?.setAttribute("aria-pressed", String(theme === DARK));
    document.querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === DARK ? "#201a22" : "#faf6ef");
  };

  updateTheme();
  document.addEventListener("DOMContentLoaded", () => {
    const toggle = document.querySelector(".theme-toggle");
    const languages = document.querySelector(".language-menu");
    if (toggle) {
      toggle.hidden = false;
      updateTheme(toggle);
      toggle.addEventListener("click", () => {
        preferred = root.dataset.theme === DARK ? LIGHT : DARK;
        try {
          localStorage.setItem(key, preferred);
        } catch {
          // The setting remains active until navigation.
        }
        updateTheme(toggle);
      });
    }
    system.addEventListener("change", () => updateTheme(toggle));

    if (languages) {
      document.addEventListener("click", (event) => {
        if (languages.open && !languages.contains(event.target)) {
          languages.open = false;
        }
      });
      languages.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && languages.open) {
          languages.open = false;
          languages.querySelector("summary").focus();
        }
      });
    }
  });
})();
