(() => {
  "use strict";

  const buttons = [...document.querySelectorAll("[data-gallery] button[data-src]")];
  if (!buttons.length) return;

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dialog = document.createElement("dialog");
  dialog.className = "lightbox";
  dialog.setAttribute("aria-label", "Photograph");
  dialog.innerHTML = `
    <button type="button" class="lightbox__close" data-close>Close</button>
    <button type="button" class="lightbox__nav lightbox__prev" data-prev aria-label="Previous photograph">‹</button>
    <figure class="lightbox__fig">
      <img alt="">
      <figcaption></figcaption>
    </figure>
    <button type="button" class="lightbox__nav lightbox__next" data-next aria-label="Next photograph">›</button>`;
  document.body.append(dialog);

  const img = dialog.querySelector("img");
  const cap = dialog.querySelector("figcaption");
  let list = buttons;
  let index = 0;
  let opener = null;

  const show = (i) => {
    index = (i + list.length) % list.length;
    const btn = list[index];
    img.src = btn.getAttribute("data-src");
    img.alt = btn.getAttribute("data-alt") || "";
    cap.textContent = btn.getAttribute("data-alt") || "";
    const solo = list.length < 2;
    dialog.querySelector("[data-prev]").hidden = solo;
    dialog.querySelector("[data-next]").hidden = solo;
  };

  const open = (i, from) => {
    opener = from || document.activeElement;
    show(i);
    if (!dialog.open) dialog.showModal();
    dialog.querySelector("[data-close]").focus();
  };

  const close = () => {
    dialog.close();
    if (opener && opener.focus) opener.focus();
  };

  buttons.forEach((btn, i) => btn.addEventListener("click", () => open(i, btn)));
  dialog.querySelector("[data-close]").addEventListener("click", close);
  dialog.querySelector("[data-prev]").addEventListener("click", () => show(index - 1));
  dialog.querySelector("[data-next]").addEventListener("click", () => show(index + 1));
  dialog.addEventListener("click", (e) => { if (e.target === dialog) close(); });
  dialog.addEventListener("cancel", () => { if (opener && opener.focus) opener.focus(); });
  dialog.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); show(index - 1); }
    if (e.key === "ArrowRight") { e.preventDefault(); show(index + 1); }
  });
  if (reduce) dialog.style.setProperty("scroll-behavior", "auto");
})();
