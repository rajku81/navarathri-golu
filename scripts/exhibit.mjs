// Pages for Archana's stories, the 2012 blog, the Golu years, and the 2026 notes.
// Wording is taken from the content files. Nothing new is written in her voice.
import { esc } from "./chrome.mjs";

export function firstSentence(text, max = 220) {
  const src = String(text || "").replace(/\s+/g, " ").trim();
  const sentence = (src.split(/(?<=[.!?])\s/)[0] || src).trim();
  if (sentence.length <= max) return sentence;
  const cut = sentence.slice(0, max);
  const sp = cut.lastIndexOf(" ");
  return (sp > 80 ? cut.slice(0, sp) : cut).replace(/[.,;:\s]+$/, "") + "…";
}

function richPara(p) {
  const src = String(p);
  const aside = src.match(/^_([\s\S]+)_$/);
  const strong = src.match(/^\*\*([\s\S]+)\*\*$/);
  if (aside) return `<p class="aside">${esc(aside[1])}</p>`;
  if (strong) return `<p class="emph">${esc(strong[1])}</p>`;
  return `<p>${esc(src)}</p>`;
}

function photoButton(src, alt) {
  if (!src) return "";
  return `<button type="button" class="photo-grid__btn" data-src="${esc(src)}" data-alt="${esc(alt)}"><img src="${esc(src)}" alt="${esc(alt)}" loading="lazy"></button>`;
}

export function dollStoryHtml(story) {
  const photos = [
    story.doll ? photoButton(story.doll, `${story.title}, Golu doll`) : "",
    story.card ? photoButton(story.card, `Archana’s original card for ${story.title}`) : ""
  ].filter(Boolean).join("");
  const quotes = (story.quotes || []).map((q) => `<blockquote>${esc(q)}</blockquote>`).join("");
  const intro = (story.intro || []).map(richPara).join("");
  const items = story.list && story.list.items
    ? `<ol class="story-items">${story.list.items.map((it) => `<li><h2>${esc(it.name)}${it.tag ? ` <small>${esc(it.tag)}</small>` : ""}</h2><p>${esc(it.text)}</p></li>`).join("")}</ol>`
    : "";
  const body = (story.body || []).map(richPara).join("");
  const source = story.sourceUrl
    ? `<p class="more-links"><a href="${esc(story.sourceUrl)}">${esc(story.sourceLabel || "Original post")}</a></p>`
    : "";
  return `<main id="main" class="page-main">
  <article class="wrap">
    <header class="page-head">
      <p class="eyebrow"><a href="/stories">Stories</a></p>
      <h1>${esc(story.title)}</h1>
      <p class="byline">by Archana</p>
    </header>
    ${photos ? `<div class="photo-grid photo-grid--pair" data-gallery>${photos}</div>` : ""}
    <div class="prose">
      ${quotes}
      ${intro}
      ${items}
      ${story.subtitle ? `<h2>${esc(story.subtitle)}</h2>` : ""}
      ${body}
      ${story.closing ? `<p class="closing">${esc(story.closing)}</p>` : ""}
      ${source}
    </div>
    <p class="more-links"><a href="/stories">All stories</a></p>
  </article>
</main>`;
}

export function dollStoriesIndexHtml(stories) {
  const cards = stories.map((s, i) => {
    const img = s.doll || s.card;
    const blurb = firstSentence([...(s.intro || []), ...(s.body || [])].find(Boolean) || s.closing || "");
    return `<li>
      <a class="recipe-card" href="/stories/${esc(s.slug)}">
        ${img ? `<img class="recipe-card__photo" src="${esc(img)}" alt="">` : ""}
        <span class="recipe-card__n">${String(i + 1).padStart(2, "0")}</span>
        <h2 class="recipe-card__title">${esc(s.title)}</h2>
        ${blurb ? `<p class="recipe-card__blurb">${esc(blurb)}</p>` : ""}
        <span class="recipe-card__go">Read the story</span>
      </a>
    </li>`;
  }).join("");
  return `<main id="main" class="page-main">
  <header class="page-head wrap">
    <p class="eyebrow">By Archana</p>
    <h1>Stories</h1>
    <p class="page-head__lede">The eight stories Archana wrote for the dolls on the golu steps.</p>
  </header>
  <div class="wrap">
    <ul class="recipe-grid">${cards}</ul>
  </div>
</main>`;
}

function withTerms(text, glossary, used) {
  let out = esc(text);
  for (const [key, note] of Object.entries(glossary || {})) {
    if (used.has(key)) continue;
    const re = new RegExp(`\\b(${key})\\b`, "i");
    if (re.test(out)) {
      used.add(key);
      out = out.replace(re, `<abbr title="${esc(note)}">$1</abbr>`);
    }
  }
  return out;
}

export function blog2012Html(blog) {
  const used = new Set();
  const glossary = blog.glossary || {};
  let html = "";
  let goddesses = [];
  let days = [];
  const flushGoddesses = () => {
    if (!goddesses.length) return;
    html += `<div class="trio">${goddesses.join("")}</div>`;
    goddesses = [];
  };
  const flushDays = () => {
    if (!days.length) return;
    html += `<div class="trio">${days.join("")}</div>`;
    days = [];
  };
  for (const block of blog.blocks || []) {
    if (block.type === "goddess") {
      flushDays();
      goddesses.push(`<section class="trio__card"><p class="recipe-card__n">Nights ${block.nights.join(", ")}</p><h2>${esc(block.name)}</h2><p>${withTerms(block.text, glossary, used)}</p></section>`);
      continue;
    }
    if (block.type === "day") {
      flushGoddesses();
      days.push(`<section class="trio__card"><p class="recipe-card__n">${esc(block.label)}</p><h2>${esc(block.name)}</h2><p>${withTerms(block.text, glossary, used)}</p></section>`);
      continue;
    }
    flushGoddesses();
    flushDays();
    if (block.type === "heading") html += `<h2>${esc(block.text)}</h2>`;
    else if (block.type === "quote") html += `<blockquote>${withTerms(block.text, glossary, used)}</blockquote>`;
    else html += `<p>${withTerms(block.text, glossary, used)}</p>`;
  }
  flushGoddesses();
  flushDays();
  const photos = (blog.photos || []).map((p) => photoButton(p.src || p.image, p.alt || p.caption || "Golu 2012")).join("");
  const notes = Object.values(glossary).map((n) => `<p>${esc(n)}</p>`).join("");
  return `<main id="main" class="page-main">
  <article class="wrap">
    <header class="page-head">
      <p class="eyebrow">Written in 2012</p>
      <h1>${esc(blog.title)}</h1>
      <p class="byline">${esc(blog.byline || "by Archana")}</p>
    </header>
    ${photos ? `<div class="photo-grid" data-gallery>${photos}</div>` : ""}
    <div class="prose blog-2012">
      ${html}
      ${blog.signoff ? `<p class="sig">${esc(blog.signoff)}</p>` : ""}
      ${notes ? `<footer class="letter">${notes}</footer>` : ""}
    </div>
  </article>
</main>`;
}

export function goluIndexHtml({ years, festival }) {
  const cards = years.map((y) => `<li>
    <a class="year-card" href="/golu/${esc(y.year)}">
      <img src="${esc(y.photos[0].src)}" alt="">
      <span class="year-card__meta"><b>${esc(y.year)}</b><span>${y.photos.length} photograph${y.photos.length === 1 ? "" : "s"}</span></span>
    </a>
  </li>`).join("");
  const dates = festival && festival.label
    ? `<p class="page-head__lede">Navarathri ${esc(festival.year)} · ${esc(festival.label)}</p>`
    : `<p class="page-head__lede">Photographs of the golu in our Columbus home, year by year.</p>`;
  return `<main id="main" class="page-main">
  <header class="page-head wrap">
    <p class="eyebrow">Columbus, Indiana · since 2005</p>
    <h1>Golu</h1>
    ${dates}
  </header>
  <div class="wrap">
    <ul class="year-grid">${cards}</ul>
    <nav class="more-links" aria-label="Related">
      <a href="/blog/2012">Archana’s 2012 Navarathri note</a>
      <a href="/golu/2026-update">2026 Golu note</a>
      <a href="/golu/music-night">Music night</a>
      <a href="/photos">Photographs</a>
      <a href="/stories">Doll stories</a>
    </nav>
  </div>
</main>`;
}

export function yearHtml(year, photos) {
  const grid = photos.map((p) => photoButton(p.src, p.alt || `Golu ${year}`)).join("");
  return `<main id="main" class="page-main">
  <header class="page-head wrap">
    <p class="eyebrow"><a href="/golu">Golu</a></p>
    <h1>${esc(year)}</h1>
    <p class="page-head__lede">${photos.length} photograph${photos.length === 1 ? "" : "s"} from the golu that year.</p>
  </header>
  <div class="wrap">
    <div class="photo-grid" data-gallery>${grid}</div>
    <p class="more-links"><a href="/golu">All years</a></p>
  </div>
</main>`;
}

export function updateHtml(update) {
  const photos = (update.photos || []).filter((p) => p.image).map((p) => photoButton(p.image, p.caption || "Golu 2026")).join("");
  const body = (update.paragraphs || []).map((p) => `<p>${esc(p)}</p>`).join("");
  const aside = update.aside && (update.aside.paragraphs || []).length
    ? `<aside class="letter"><h2>${esc(update.aside.title || "")}</h2>${update.aside.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("")}${update.aside.author ? `<p class="sig">${esc(update.aside.author)}</p>` : ""}</aside>`
    : "";
  const when = [update.author && `by ${update.author}`, update.date].filter(Boolean).join(" · ");
  return `<main id="main" class="page-main">
  <article class="wrap">
    <header class="page-head">
      <p class="eyebrow">${esc(update.eyebrow || "2026")}</p>
      <h1>${esc(update.title)}</h1>
      ${when ? `<p class="byline">${esc(when)}</p>` : ""}
    </header>
    ${photos ? `<div class="photo-grid" data-gallery>${photos}</div>` : ""}
    <div class="prose">${body}</div>
    ${aside}
  </article>
</main>`;
}

export function concertHtml(concert) {
  const songs = (concert.videos || []).filter((v) => v.id).map((v, i) =>
    `<li><a href="https://www.youtube.com/watch?v=${esc(v.id)}" rel="noopener noreferrer">${esc(v.title || `Song ${i + 1}`)}</a></li>`
  ).join("");
  const photos = (concert.photos || []).filter((p) => p.image).map((p) => photoButton(p.image, p.caption || concert.title || "Music night")).join("");
  return `<main id="main" class="page-main">
  <article class="wrap">
    <header class="page-head">
      <p class="eyebrow">${esc(concert.eyebrow || "Music night")}</p>
      <h1>${esc(concert.title || "Music night")}</h1>
      ${concert.subtitle ? `<p class="page-head__lede">${esc(concert.subtitle)}</p>` : ""}
    </header>
    ${concert.playlistUrl ? `<p class="more-links"><a href="${esc(concert.playlistUrl)}" rel="noopener noreferrer">Open the playlist on YouTube</a></p>` : ""}
    ${songs ? `<ol class="song-list">${songs}</ol>` : ""}
    ${photos ? `<h2>Photographs</h2><div class="photo-grid" data-gallery>${photos}</div>` : ""}
    ${concert.albumUrl ? `<p class="more-links"><a href="${esc(concert.albumUrl)}" rel="noopener noreferrer">The full album</a></p>` : ""}
  </article>
</main>`;
}

export function homeSlides({ archana, blog, update, concert, posts }) {
  const slides = [{
    eyebrow: "Columbus, Indiana · since 2005",
    title: "Festival sweets, and a golu full of stories.",
    titleTag: "h1",
    text: "South Indian festival sweets from our kitchen, and the Navarathri golu we have dressed, photographed, and remembered at home since 2005.",
    href: "/golu",
    cta: "Golu",
    secondary: { href: "/recipes", label: "Recipes" },
    image: "/media/2026/img-0082.jpg",
    alt: "A woman in a maroon and ivory silk saree stands before the family’s Navarathri golu, dolls arranged in rows on lighted white steps."
  }];
  if (archana) {
    slides.push({
      eyebrow: "About Archana",
      title: archana.title || "Meet Archana",
      text: firstSentence((archana.paragraphs || [])[0] || ""),
      href: "/about",
      cta: "About Archana",
      image: archana.photo || "/media/archana.jpg",
      alt: archana.photoAlt || "Archana"
    });
  }
  if (blog) {
    const opening = (blog.blocks || []).find((b) => b.type === "p");
    slides.push({
      eyebrow: "Archana · 2012",
      title: blog.title || "Navarathri",
      text: firstSentence(opening && opening.text),
      href: "/blog/2012",
      cta: "Read the 2012 note",
      image: (blog.photos && blog.photos[0] && (blog.photos[0].src || blog.photos[0].image)) || "/media/2012/golu-2012-1.jpg",
      alt: "Golu 2012"
    });
  }
  if (update && (update.paragraphs || []).length) {
    slides.push({
      eyebrow: update.eyebrow || "2026",
      title: update.title,
      text: firstSentence(update.paragraphs[0]),
      href: "/golu/2026-update",
      cta: "Read the 2026 note",
      image: (update.photos && update.photos[0] && update.photos[0].image) || "/media/2026/img-0087.jpg",
      alt: (update.photos && update.photos[0] && update.photos[0].caption) || "Golu 2026"
    });
  }
  if (concert && concert.show !== false && concert.title) {
    const pic = (concert.photos || []).find((p) => p.image);
    slides.push({
      eyebrow: concert.eyebrow || "Music night",
      title: concert.title,
      text: concert.subtitle || "",
      href: "/golu/music-night",
      cta: "Music night",
      image: (pic && pic.image) || "/media/concert-2026/concert-01.jpg",
      alt: (pic && pic.caption) || concert.title
    });
  }
  for (const post of posts || []) {
    slides.push({
      eyebrow: "Stories",
      title: post.title,
      text: "",
      href: `/stories/${post.slug}`,
      cta: "Read",
      image: post.cover || "/media/2026/img-0082.jpg",
      alt: post.title
    });
  }
  return slides;
}

export function carouselHtml(slides) {
  const total = slides.length;
  const track = slides.map((s, i) => {
    const Tag = s.titleTag || "h2";
    const actions = `${s.secondary ? `<a class="site-btn site-btn--solid" href="${esc(s.secondary.href)}">${esc(s.secondary.label)}</a>` : ""}<a class="site-btn ${s.secondary ? "site-btn--line" : "site-btn--solid"}" href="${esc(s.href)}">${esc(s.cta)}</a>`;
    return `<article class="carousel__slide" id="slide-${i + 1}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${total}">
      <figure class="carousel__photo">
        <img src="${esc(s.image)}" alt="${esc(s.alt)}" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'}>
      </figure>
      <div class="carousel__copy">
        ${s.eyebrow ? `<p class="eyebrow">${esc(s.eyebrow)}</p>` : ""}
        <${Tag} ${i === 0 ? 'id="home-title"' : ""}>${esc(s.title)}</${Tag}>
        ${s.text ? `<p>${esc(s.text)}</p>` : ""}
        <div class="hero__actions">${actions}</div>
      </div>
    </article>`;
  }).join("");
  const dots = slides.map((s, i) =>
    `<button type="button" class="carousel__dot" role="tab" aria-selected="${i === 0 ? "true" : "false"}" aria-controls="slide-${i + 1}" aria-label="Show slide ${i + 1}: ${esc(s.title)}" ${i === 0 ? "" : 'tabindex="-1"'}></button>`
  ).join("");
  return `<section class="carousel wrap wrap--wide" data-carousel aria-roledescription="carousel" aria-label="Highlights" tabindex="0">
  <p class="visually-hidden carousel__status" aria-live="polite">Slide 1 of ${total}</p>
  <div class="carousel__frame">
    <button type="button" class="carousel__arrow carousel__prev" aria-label="Previous slide">‹</button>
    <div class="carousel__viewport">
      <div class="carousel__track">${track}</div>
    </div>
    <button type="button" class="carousel__arrow carousel__next" aria-label="Next slide">›</button>
  </div>
  <div class="carousel__bar">
    <div class="carousel__dots" role="tablist" aria-label="Slides">${dots}</div>
    <button type="button" class="carousel__pause" aria-pressed="false">Pause</button>
  </div>
</section>`;
}

export function thisYearHtml(update, concert) {
  const cards = [];
  if (update && (update.paragraphs || []).length) {
    cards.push(`<li><a class="recipe-card" href="/golu/2026-update">
      <span class="recipe-card__n">2026</span>
      <h2 class="recipe-card__title">${esc(update.title)}</h2>
      <p class="recipe-card__blurb">${esc(firstSentence(update.paragraphs[0]))}</p>
      <span class="recipe-card__go">Read the note</span>
    </a></li>`);
  }
  if (concert && concert.title) {
    cards.push(`<li><a class="recipe-card" href="/golu/music-night">
      <span class="recipe-card__n">2026</span>
      <h2 class="recipe-card__title">${esc(concert.title)}</h2>
      ${concert.subtitle ? `<p class="recipe-card__blurb">${esc(concert.subtitle)}</p>` : ""}
      <span class="recipe-card__go">Music night</span>
    </a></li>`);
  }
  if (!cards.length) return "";
  return `<section class="band" aria-labelledby="year-title">
    <div class="wrap">
      <div class="section-intro">
        <p class="eyebrow">This Navarathri</p>
        <h2 id="year-title">2026 at home</h2>
      </div>
      <ul class="recipe-grid">${cards.join("")}</ul>
    </div>
  </section>`;
}
