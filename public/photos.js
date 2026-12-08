// The year-by-year photo gallery, same behaviour as on the Golu exhibit.
(() => {
  "use strict";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const h = (tag, attrs = {}, html = "") => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v !== false && v != null) el.setAttribute(k, v === true ? "" : v);
    }
    if (html) el.innerHTML = html;
    return el;
  };

  const PHOTOS = window.PHOTOS || {};
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const timeline = $("#timeline");
  const gallery = $("#gallery");
  if (!timeline || !gallery) return;

  const lightbox = (() => {
    const box = $("#lightbox"), img = $("#lbImg"), cap = $("#lbCap");
    let list = [], idx = 0, prevFocus = null;
    const show = () => {
      const p = list[idx];
      img.src = p.src;
      img.alt = p.alt || "";
      cap.textContent = p.alt || "";
      $("#lbPrev").hidden = $("#lbNext").hidden = list.length < 2;
    };
    const api = {
      open(l, i) {
        list = l;
        idx = i;
        prevFocus = document.activeElement;
        show();
        box.hidden = false;
        document.body.classList.add("no-scroll");
        $("#lbClose").focus();
      },
      close() {
        box.hidden = true;
        document.body.classList.remove("no-scroll");
        if (prevFocus && prevFocus.focus) prevFocus.focus();
      },
      go(d) { idx = (idx + d + list.length) % list.length; show(); },
      get isOpen() { return !box.hidden; }
    };
    $("#lbClose").addEventListener("click", api.close);
    $("#lbPrev").addEventListener("click", () => api.go(-1));
    $("#lbNext").addEventListener("click", () => api.go(1));
    box.addEventListener("click", (e) => { if (e.target === box) api.close(); });
    document.addEventListener("keydown", (e) => {
      if (!api.isOpen) return;
      if (e.key === "Escape") api.close();
      if (e.key === "ArrowLeft") api.go(-1);
      if (e.key === "ArrowRight") api.go(1);
    });
    return api;
  })();

  const lastYear = Math.max(new Date().getFullYear(), ...Object.keys(PHOTOS).map(Number));
  const years = [];
  for (let y = 2005; y <= lastYear; y++) years.push(String(y));
  const yearsWithPhotos = years.filter((y) => (PHOTOS[y] || []).length);

  function showYear(y) {
    $$(".year", timeline).forEach((b) => b.setAttribute("aria-selected", String(b.dataset.year === y)));
    const sel = $(`.year[data-year="${y}"]`, timeline);
    if (sel) timeline.scrollLeft = sel.offsetLeft - timeline.clientWidth / 2 + sel.clientWidth / 2;
    const list = PHOTOS[y] || [];
    gallery.innerHTML = "";
    if (!list.length) {
      gallery.append(h("div", { class: "gallery__empty" }, `<b>${y}</b>No photos added yet.`));
      return;
    }
    const track = h("div", { class: "carousel__track", tabindex: "0", "aria-label": `Golu ${y} photos` });
    const thumbs = h("div", { class: "carousel__thumbs" });
    const count = h("p", { class: "carousel__count", "aria-live": "polite" });
    list.forEach((p, i) => {
      const slide = h("figure", { class: "carousel__slide" });
      const b = h("button", { "aria-label": `Open photo ${i + 1} of ${list.length}` }, `<img src="${p.src}" alt="${esc(p.alt || `Golu ${y}`)}" loading="${i < 2 ? "eager" : "lazy"}">`);
      b.addEventListener("click", () => lightbox.open(list, i));
      slide.append(b);
      track.append(slide);
      const t = h("button", { class: "carousel__thumb", "aria-label": `Photo ${i + 1}` }, `<img src="${p.src}" alt="" loading="lazy">`);
      t.addEventListener("click", () => go(i));
      thumbs.append(t);
    });
    let at = 0;
    const mark = (i) => {
      at = i;
      count.textContent = `${y} · ${i + 1} / ${list.length}`;
      $$(".carousel__thumb", thumbs).forEach((t, k) => t.classList.toggle("is-active", k === i));
      const t = thumbs.children[i];
      if (t) thumbs.scrollTo({ left: t.offsetLeft - thumbs.clientWidth / 2 + t.clientWidth / 2, behavior: reduced ? "auto" : "smooth" });
    };
    const go = (i) => {
      i = (i + list.length) % list.length;
      track.scrollTo({ left: i * track.clientWidth, behavior: reduced ? "auto" : "smooth" });
      mark(i);
    };
    let tick;
    track.addEventListener("scroll", () => {
      clearTimeout(tick);
      tick = setTimeout(() => {
        const i = Math.round(track.scrollLeft / track.clientWidth);
        if (i !== at) mark(i);
      }, 80);
    });
    track.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") { e.preventDefault(); go(at - 1); }
      if (e.key === "ArrowRight") { e.preventDefault(); go(at + 1); }
    });
    const prev = h("button", { class: "icon-btn carousel__prev", "aria-label": "Previous photo" }, "‹");
    const next = h("button", { class: "icon-btn carousel__next", "aria-label": "Next photo" }, "›");
    prev.addEventListener("click", () => go(at - 1));
    next.addEventListener("click", () => go(at + 1));
    const stage = h("div", { class: "carousel__stage" });
    stage.append(track);
    if (list.length > 1) stage.append(prev, next);
    const wrap = h("div", { class: "carousel" });
    wrap.append(stage, count);
    if (list.length > 1) wrap.append(thumbs);
    gallery.append(wrap);
    mark(0);
  }

  years.forEach((y) => {
    const b = h("button", {
      class: "year" + ((PHOTOS[y] || []).length ? " has-photos" : ""),
      role: "tab",
      "data-year": y,
      "aria-selected": "false"
    }, `<i></i>${y}`);
    b.addEventListener("click", () => showYear(y));
    timeline.append(b);
  });
  const startYear = yearsWithPhotos[yearsWithPhotos.length - 1] || years[years.length - 1];
  showYear(startYear);
  requestAnimationFrame(() => {
    const sel = $(`.year[data-year="${startYear}"]`, timeline);
    if (sel) timeline.scrollLeft = sel.offsetLeft - timeline.clientWidth / 2 + sel.clientWidth / 2;
  });
})();
