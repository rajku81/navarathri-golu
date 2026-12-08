// Landing page, recipes index, stories, and about. Recipe words stay in the recipe pages.
import { esc } from "./chrome.mjs";

export const HOME_TITLE = "Golu & Sweets";
export const HOME_DESC = "South Indian festival sweets and the Navarathri golu we have kept in our Columbus, Indiana home since 2005. Recipes by Raj Subramanian. Stories by Archana Rajkumar.";

export const HASH_REDIRECT = `<script>
(function () {
  var h = location.hash;
  if (/^#(update|concert|blog|archana|posts|golu|recipes|years|kind-words|hero)\\b/.test(h) || /^#(recipe-|story\\/|post\\/|goddess-|day)/.test(h)) {
    location.replace("/golu" + h);
  }
})();
</script>`;

const shortName = (t) => String(t).replace(/\s*\([^)]*\)\s*$/, "");
const englishNote = (t) => {
  const m = String(t).match(/\(([^)]+)\)\s*$/);
  return m ? m[1] : "";
};

export function cardBlurb(r) {
  const src = String(r.lead || (r.story && r.story[0]) || "").replace(/\s+/g, " ").trim();
  const sentence = src.split(/(?<=[.!?])\s/)[0] || src;
  if (sentence.length <= 150) return sentence;
  const cut = sentence.slice(0, 150);
  const sp = cut.lastIndexOf(" ");
  return (sp > 70 ? cut.slice(0, sp) : cut).replace(/[.,;:\s]+$/, "") + "…";
}

export function plainText(html) {
  return String(html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export function prettyDate(iso) {
  if (!iso) return "";
  const [y, m, d] = String(iso).split("-").map(Number);
  if (!y || !m || !d) return String(iso);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    year: "numeric", month: "long", day: "numeric", timeZone: "UTC"
  });
}

function excerpt(text, n = 180) {
  const src = String(text || "").replace(/\s+/g, " ").trim();
  if (src.length <= n) return src;
  const cut = src.slice(0, n);
  const sp = cut.lastIndexOf(" ");
  return (sp > 80 ? cut.slice(0, sp) : cut).replace(/[.,;:\s]+$/, "") + "…";
}

function recipeCard(r, i) {
  const note = englishNote(r.title);
  const meta = [r.titleTamil, note].filter(Boolean).map((part, idx) =>
    idx === 0 && r.titleTamil && part === r.titleTamil ? `<span lang="ta">${esc(part)}</span>` : esc(part)
  ).join(" · ");
  const photo = r.photo
    ? `<img class="recipe-card__photo" src="${esc(r.photo)}" alt="">`
    : "";
  return `<li>
    <a class="recipe-card" href="/recipes/${esc(r.slug)}">
      ${photo}
      <span class="recipe-card__n">${String(i + 1).padStart(2, "0")}</span>
      <h3 class="recipe-card__title">${esc(shortName(r.title))}</h3>
      ${meta ? `<p class="recipe-card__meta">${meta}</p>` : ""}
      <p class="recipe-card__blurb">${esc(cardBlurb(r))}</p>
      <span class="recipe-card__go">Read the recipe</span>
    </a>
  </li>`;
}

function storyCard(p, feature) {
  const text = excerpt(plainText(p.html));
  const who = [prettyDate(p.date), p.author].filter(Boolean).join(" · ");
  const img = p.cover
    ? `<img class="story-card__img" src="${esc(p.cover)}" alt="">`
    : "";
  return `<li>
    <a class="story-card${feature ? " story-card--feature" : ""}" href="/stories/${esc(p.slug)}">
      ${img}
      <span>
        ${who ? `<span class="story-card__date">${esc(who)}</span>` : ""}
        <h3 class="story-card__title">${esc(p.title)}</h3>
        ${text ? `<p>${esc(text)}</p>` : ""}
      </span>
    </a>
  </li>`;
}

export function landingHtml({ recipes, posts, archana }) {
  const featured = recipes.slice(0, 4);
  const cards = featured.map(recipeCard).join("");
  const paras = (archana && archana.paragraphs) || [];
  const aboutBits = paras.slice(0, 2).map((p) => `<p>${esc(p)}</p>`).join("");
  const photo = archana && archana.photo
    ? `<figure>
        <img src="${esc(archana.photo)}" alt="${esc(archana.photoAlt || "Archana")}" width="800" height="1000" loading="lazy">
      </figure>`
    : "";
  const stories = posts.length
    ? `<ul class="story-list">${posts.slice(0, 3).map((p, i) => storyCard(p, i === 0 && posts.length > 1)).join("")}</ul>
       <p class="more-links"><a href="/stories">All stories</a></p>`
    : `<div class="soon">
        <p class="eyebrow">Coming soon</p>
        <p>Archana and Raj will post notes here through the year — a kitchen story, a visit, a memory that isn’t only Navarathri. Nothing is up yet.</p>
        <p class="more-links"><a href="/golu">The golu is here in the meantime</a></p>
      </div>`;

  return `<main id="main">
  <section class="hero wrap wrap--wide" aria-labelledby="home-title">
    <figure class="hero__photo">
      <img src="/media/2026/img-0082.jpg" width="1350" height="1800" alt="A woman in a maroon and ivory silk saree stands before the family’s Navarathri golu, dolls arranged in rows on lighted white steps." fetchpriority="high">
      <figcaption class="hero__caption">Our golu, Navarathri 2026</figcaption>
    </figure>
    <div class="hero__copy">
      <p class="eyebrow">Columbus, Indiana · since 2005</p>
      <h1 id="home-title">Festival sweets, and a golu full of stories.</h1>
      <p class="hero__lede">South Indian festival sweets from our kitchen, and the Navarathri golu we have dressed, photographed, and remembered at home since 2005.</p>
      <div class="hero__actions">
        <a class="site-btn site-btn--solid" href="/recipes">Recipes</a>
        <a class="site-btn site-btn--line" href="/golu">Golu</a>
      </div>
    </div>
  </section>

  <section class="band" aria-labelledby="sweets-title">
    <div class="wrap">
      <div class="section-intro">
        <p class="eyebrow">From the kitchen</p>
        <div class="section-intro__row">
          <h2 id="sweets-title">Festival sweets</h2>
          <a class="text-link" href="/recipes">All recipes</a>
        </div>
        <p>The sweets Raj makes for Navarathri, written the way he cooks them.</p>
      </div>
      <ul class="recipe-grid">${cards}</ul>
    </div>
  </section>

  <section class="band" aria-labelledby="about-title">
    <div class="wrap about-grid">
      ${photo}
      <div>
        <p class="eyebrow">The storyteller</p>
        <h2 id="about-title">${esc((archana && archana.title) || "About")}</h2>
        <div class="prose">
          ${aboutBits}
          ${archana && archana.closing ? `<p class="closing">${esc(archana.closing)}</p>` : ""}
        </div>
        <p class="more-links"><a href="/about">More about Archana</a></p>
      </div>
    </div>
  </section>

  <section class="band" aria-labelledby="stories-title">
    <div class="wrap">
      <div class="section-intro">
        <p class="eyebrow">Stories</p>
        <h2 id="stories-title">From the rest of the year</h2>
        ${posts.length ? `<p>Notes from the house, not only from the nine nights.</p>` : ""}
      </div>
      ${stories}
    </div>
  </section>
</main>`;
}

export function recipesIndexHtml({ recipes, intro }) {
  const letter = intro && (intro.paragraphs || []).length
    ? `<div class="letter">${intro.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("")}${intro.signature ? `<p class="sig">${esc(intro.signature)}</p>` : ""}</div>`
    : "";
  const cards = recipes.length
    ? `<ul class="recipe-grid">${recipes.map(recipeCard).join("")}</ul>`
    : `<p>Recipes will be added here.</p>`;
  return `<main id="main" class="page-main">
  <header class="page-head wrap">
    <p class="eyebrow">Raj’s sweet kitchen</p>
    <h1>Recipes</h1>
    <p class="page-head__lede">South Indian festival sweets, one recipe to a page.</p>
  </header>
  <div class="wrap">
    ${letter}
    ${cards}
  </div>
</main>`;
}

export function aboutHtml(archana) {
  const a = archana || {};
  const paras = (a.paragraphs || []).map((p) => `<p>${esc(p)}</p>`).join("");
  const photo = a.photo
    ? `<figure>
        <img src="${esc(a.photo)}" alt="${esc(a.photoAlt || "Archana")}" width="800" height="1000">
        <figcaption>Archana</figcaption>
      </figure>`
    : "";
  return `<main id="main" class="page-main">
  <header class="page-head wrap">
    <p class="eyebrow">Columbus, Indiana · since 2005</p>
    <h1>${esc(a.title || "About")}</h1>
    <p class="page-head__lede">Navarathri and Golu in our home, and the sweets that come with them.</p>
  </header>
  <div class="wrap about-grid">
    ${photo}
    <div class="prose">
      ${paras}
      ${a.closing ? `<p class="closing">${esc(a.closing)}</p>` : ""}
      ${a.signature ? `<p class="sig">${esc(a.signature)}</p>` : ""}
      <nav class="more-links" aria-label="Related">
        <a href="/golu#blog">Archana’s 2012 note</a>
        <a href="/golu">The Golu</a>
        <a href="/recipes">Recipes</a>
      </nav>
    </div>
  </div>
</main>`;
}

export function storiesIndexHtml(posts) {
  const list = posts.length
    ? `<ul class="story-list">${posts.map((p, i) => storyCard(p, i === 0)).join("")}</ul>`
    : `<div class="soon">
        <p class="eyebrow">Coming soon</p>
        <p>This is where year-round notes will go — something from the kitchen, a visit, a day that isn’t Navarathri. Archana or Raj can add one from the phone. The first story isn’t up yet.</p>
        <p class="more-links"><a href="/golu">Read the Golu in the meantime</a></p>
      </div>`;
  return `<main id="main" class="page-main">
  <header class="page-head wrap">
    <p class="eyebrow">Blog</p>
    <h1>Stories</h1>
    <p class="page-head__lede">Notes from our house, in any season.</p>
  </header>
  <div class="wrap">
    ${list}
  </div>
</main>`;
}

export function storyHtml(post) {
  const who = [prettyDate(post.date), post.author].filter(Boolean).join(" · ");
  const cover = post.cover
    ? `<img class="story-cover" src="${esc(post.cover)}" alt="">`
    : "";
  const gallery = (post.photos || []).filter((src) => src && src !== post.cover);
  const more = gallery.length
    ? `<div class="story-gallery">${gallery.map((src) => `<img src="${esc(src)}" alt="" loading="lazy">`).join("")}</div>`
    : "";
  return `<main id="main" class="page-main">
  <article class="wrap">
    <header class="page-head">
      <p class="eyebrow">Stories</p>
      <h1>${esc(post.title)}</h1>
      ${who ? `<p class="byline">${esc(who)}</p>` : ""}
    </header>
    ${cover}
    <div class="prose">${post.html}</div>
    ${more}
    <p class="more-links"><a href="/stories">All stories</a></p>
  </article>
</main>`;
}

export function storyDescription(post) {
  return excerpt(plainText(post.html), 155);
}
