(() => {
  "use strict";

  const header = document.querySelector(".site-header");
  if (!header) return;

  header.classList.add("js");

  const toggle = header.querySelector(".nav-toggle");
  const label = toggle ? toggle.querySelector(".nav-toggle__label") : null;
  const subBtn = header.querySelector(".sub-toggle");
  const subItem = header.querySelector(".has-sub");
  const subLabel = subBtn ? subBtn.querySelector(".visually-hidden") : null;

  const setMenu = (open) => {
    if (!toggle) return;
    toggle.setAttribute("aria-expanded", String(open));
    if (label) label.textContent = open ? "Close" : "Menu";
    header.classList.toggle("is-open", open);
    document.body.classList.toggle("nav-open", open);
  };

  const setSub = (open) => {
    if (!subBtn) return;
    subBtn.setAttribute("aria-expanded", String(open));
    if (subLabel) subLabel.textContent = open ? "Hide recipes" : "Show recipes";
    header.classList.toggle("sub-open", open);
  };

  if (toggle) {
    toggle.addEventListener("click", () => {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });
  }

  if (subBtn) {
    subBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      setSub(subBtn.getAttribute("aria-expanded") !== "true");
    });
  }

  if (subItem && matchMedia("(hover: hover) and (min-width: 860px)").matches) {
    subItem.addEventListener("mouseenter", () => setSub(true));
    subItem.addEventListener("mouseleave", () => setSub(false));
  }

  if (subItem) {
    subItem.addEventListener("focusout", (e) => {
      if (!subItem.contains(e.relatedTarget)) setSub(false);
    });
  }

  document.addEventListener("click", (e) => {
    if (header.contains(e.target)) return;
    setSub(false);
    if (toggle && toggle.getAttribute("aria-expanded") === "true") setMenu(false);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (subBtn && subBtn.getAttribute("aria-expanded") === "true") {
      setSub(false);
      subBtn.focus();
      return;
    }
    if (toggle && toggle.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      toggle.focus();
    }
  });

  header.addEventListener("click", (e) => {
    if (!e.target.closest("a")) return;
    if (toggle && toggle.getAttribute("aria-expanded") === "true") setMenu(false);
  });

  matchMedia("(min-width: 860px)").addEventListener("change", (e) => {
    if (e.matches) setMenu(false);
  });
})();
