(() => {
  "use strict";

  const root = document.querySelector("[data-carousel]");
  if (!root) return;

  const track = root.querySelector(".carousel__track");
  const slides = [...root.querySelectorAll(".carousel__slide")];
  const prev = root.querySelector(".carousel__prev");
  const next = root.querySelector(".carousel__next");
  const pauseBtn = root.querySelector(".carousel__pause");
  const dots = [...root.querySelectorAll(".carousel__dot")];
  const status = root.querySelector(".carousel__status");
  const viewport = root.querySelector(".carousel__viewport");
  const n = slides.length;
  if (!n) return;

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let index = 0;
  let timer = null;
  let paused = false;
  const delay = 7000;

  const setInert = (slide, hidden) => {
    slide.setAttribute("aria-hidden", hidden ? "true" : "false");
    if ("inert" in slide) slide.inert = hidden;
    slide.querySelectorAll("a, button").forEach((el) => {
      if (hidden) {
        if (!el.hasAttribute("data-tab")) el.setAttribute("data-tab", el.getAttribute("tabindex") || "");
        el.setAttribute("tabindex", "-1");
      } else if (el.hasAttribute("data-tab")) {
        const prevTab = el.getAttribute("data-tab");
        if (prevTab) el.setAttribute("tabindex", prevTab);
        else el.removeAttribute("tabindex");
        el.removeAttribute("data-tab");
      }
    });
  };

  const show = (nextIndex) => {
    index = (nextIndex + n) % n;
    track.style.transform = `translate3d(${-index * 100}%, 0, 0)`;
    slides.forEach((slide, k) => setInert(slide, k !== index));
    dots.forEach((dot, k) => {
      const on = k === index;
      dot.setAttribute("aria-selected", on ? "true" : "false");
      dot.tabIndex = on ? 0 : -1;
    });
    if (status) status.textContent = `Slide ${index + 1} of ${n}`;
  };

  const stop = () => {
    if (timer) clearInterval(timer);
    timer = null;
  };

  const start = () => {
    stop();
    if (paused || reduce || n < 2) return;
    timer = setInterval(() => show(index + 1), delay);
  };

  const go = (to) => {
    show(to);
    start();
  };

  if (prev) prev.addEventListener("click", () => go(index - 1));
  if (next) next.addEventListener("click", () => go(index + 1));
  dots.forEach((dot, k) => dot.addEventListener("click", () => go(k)));

  if (pauseBtn) {
    if (reduce) pauseBtn.hidden = true;
    pauseBtn.addEventListener("click", () => {
      paused = !paused;
      pauseBtn.setAttribute("aria-pressed", String(paused));
      pauseBtn.textContent = paused ? "Play" : "Pause";
      if (paused) stop();
      else start();
    });
  }

  root.addEventListener("mouseenter", stop);
  root.addEventListener("mouseleave", () => start());
  root.addEventListener("focusin", stop);
  root.addEventListener("focusout", (e) => {
    if (!root.contains(e.relatedTarget)) start();
  });

  root.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); go(index - 1); }
    if (e.key === "ArrowRight") { e.preventDefault(); go(index + 1); }
  });

  let startX = null;
  let pointerId = null;
  viewport.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    startX = e.clientX;
    pointerId = e.pointerId;
  });
  viewport.addEventListener("pointerup", (e) => {
    if (startX == null || e.pointerId !== pointerId) return;
    const dx = e.clientX - startX;
    startX = null;
    pointerId = null;
    if (Math.abs(dx) < 48) return;
    go(dx < 0 ? index + 1 : index - 1);
  });
  viewport.addEventListener("pointercancel", () => { startX = null; pointerId = null; });

  show(0);
  start();
})();
