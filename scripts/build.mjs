// Builds the website into dist/.
//   public/   page, styles and script (copied as is)
//   media/    photos (copied to /media)
//   content/  words and photo lists (bundled into /data.js)
// Run: npm run build
import fs from "node:fs";
import path from "node:path";
import yaml from "js-yaml";
import { marked } from "marked";
import { fileURLToPath } from "node:url";
import { SITE, SHARE_IMAGE, header, footer, documentPage, safeJson } from "./chrome.mjs";
import { HOME_TITLE, HOME_DESC, HASH_REDIRECT, landingHtml, recipesIndexHtml, aboutHtml, storyHtml, storyDescription } from "./pages.mjs";
import { dollStoryHtml, dollStoriesIndexHtml, blog2012Html, goluIndexHtml, yearHtml, updateHtml, concertHtml, homeSlides, carouselHtml, thisYearHtml, firstSentence } from "./exhibit.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const list = (dir, ext) => {
  const d = path.join(root, dir);
  return fs.existsSync(d) ? fs.readdirSync(d).filter((f) => f.endsWith(ext)).sort() : [];
};
const slugOf = (f) => path.basename(f).replace(/\.[^.]+$/, "");

// ---- Archana's 2012 post ----
const blog = JSON.parse(read("content/blog-2012.json"));
blog.photos = blog.photos.map((p) => ({ src: p.image, alt: p.caption || "Golu 2012" }));

// ---- Golu doll stories ----
const stories = list("content/stories", ".json")
  .map((f) => {
    const s = JSON.parse(read(`content/stories/${f}`));
    const clean = (a) => (a || []).map((x) => String(x).trim()).filter(Boolean);
    const items = (s.items || []).filter((it) => it && it.name);
    return {
      slug: slugOf(f),
      title: s.title,
      step: Math.min(3, Math.max(1, Number(s.step) || 3)),
      order: Number.isFinite(Number(s.order)) && s.order !== "" ? Number(s.order) : 99,
      doll: s.doll || null,
      card: s.card || null,
      bg: s.bg || "#fff7ea",
      ink: s.ink || "#6d1426",
      quotes: clean(s.quotes),
      intro: clean(s.intro),
      list: items.length ? { items } : null,
      subtitle: s.subtitle || "",
      body: clean(s.body),
      closing: s.closing || "",
      tileMark: s.tileMark || "",
      tileNote: s.tileNote || "",
      sourceLabel: s.sourceLabel || "",
      sourceUrl: s.sourceUrl || ""
    };
  })
  .sort((a, b) => a.step - b.step || a.order - b.order);

// ---- Photos by year ----
const photos = {};
for (const f of list("content/years", ".json")) {
  const y = JSON.parse(read(`content/years/${f}`));
  const year = String(y.year || slugOf(f));
  const ps = (y.photos || [])
    .map((p) => (typeof p === "string" ? { image: p } : p))
    .filter((p) => p && p.image)
    .map((p) => ({ src: p.image, alt: p.caption || `Golu ${year}` }));
  if (ps.length) photos[year] = (photos[year] || []).concat(ps);
}

// ---- Blog posts (Markdown with front matter) ----
const posts = list("content/posts", ".md")
  .map((f) => {
    const raw = read(`content/posts/${f}`);
    const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
    const meta = m ? yaml.load(m[1]) || {} : {};
    const body = (m ? m[2] : raw).trim();
    if (meta.draft) return null;
    const date = meta.date ? new Date(meta.date) : null;
    const gallery = [].concat(meta.photos || []).filter(Boolean).map((p) => (typeof p === "string" ? p : p.image)).filter(Boolean);
    return {
      slug: slugOf(f),
      title: meta.title || slugOf(f),
      date: date && !isNaN(date) ? date.toISOString().slice(0, 10) : "",
      author: meta.author || "",
      cover: meta.cover || gallery[0] || null,
      photos: gallery,
      html: /<\/?(p|h\d|ul|ol|img|br)\b/i.test(body) ? body : marked.parse(body)
    };
  })
  .filter(Boolean)
  .sort((a, b) => (b.date || "").localeCompare(a.date || ""));

// ---- Festival dates and Meet Archana ----
const festival = JSON.parse(read("content/festival.json"));
const archana = JSON.parse(read("content/archana.json"));

// ---- Recipes ----
const recipes = list("content/recipes", ".json")
  .map((f) => {
    const r = JSON.parse(read(`content/recipes/${f}`));
    const clean = (a) => (a || []).map((x) => String(x).trim()).filter(Boolean);
    return { ...r, slug: slugOf(f), order: Number(r.order) || 99,
      story: clean(r.story), ingredients: clean(r.ingredients), steps: clean(r.steps) };
  })
  .sort((a, b) => a.order - b.order);

const recipesIntro = fs.existsSync(path.join(root, "content/recipes-intro.json")) ? JSON.parse(read("content/recipes-intro.json")) : null;

// ---- Testimonials (approved notes from guests) ----
const testimonials = list("content/testimonials", ".json")
  .map((f) => JSON.parse(read(`content/testimonials/${f}`)))
  .filter((t) => t && t.name && t.message && !t.hidden)
  .map((t) => ({ name: t.name, message: t.message, publishedAt: t.publishedAt || t.submittedAt, featured: !!t.featured }))
  .sort((a, b) => String(b.publishedAt).localeCompare(String(a.publishedAt)));

// ---- This year's update (shown near the top of the home page) ----
const update = fs.existsSync(path.join(root, "content/update.json")) ? JSON.parse(read("content/update.json")) : null;

// ---- Concert (videos + photos) ----
const concertRaw = fs.existsSync(path.join(root, "content/concert.json")) ? JSON.parse(read("content/concert.json")) : null;
const concert = concertRaw && concertRaw.show !== false ? concertRaw : null;

// ---- write dist ----
fs.rmSync(dist, { recursive: true, force: true });
fs.cpSync(path.join(root, "public"), dist, { recursive: true });
fs.cpSync(path.join(root, "media"), path.join(dist, "media"), { recursive: true });
const json = (v) => JSON.stringify(v).replace(/</g, "\\u003c");
fs.writeFileSync(path.join(dist, "data.js"),
  `window.BLOG=${json(blog)};\nwindow.STORIES=${json(stories)};\nwindow.PHOTOS=${json(photos)};\nwindow.POSTS=${json(posts)};\nwindow.FESTIVAL=${json(festival)};\nwindow.ARCHANA=${json(archana)};\nwindow.RECIPES=${json(recipes)};\nwindow.RECIPES_INTRO=${json(recipesIntro)};\nwindow.TESTIMONIALS=${json(testimonials)};\nwindow.CONCERT=${json(concert)};\nwindow.UPDATE=${json(update && update.show !== false ? (({ asideDraft, ...u }) => u)(update) : null)};\n`);

// ---- recipe pages, robots.txt, sitemap.xml ----
const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const blurb = (r) => {
  const src = String(r.lead || (r.story && r.story[0]) || r.title).replace(/\s+/g, " ").trim();
  if (src.length <= 155) return src;
  const cut = src.slice(0, 155);
  const sp = cut.lastIndexOf(" ");
  return (sp > 80 ? cut.slice(0, sp) : cut).replace(/[.,;:\s]+$/, "") + "…";
};
const shortName = (t) => String(t).replace(/\s*\([^)]*\)\s*$/, "");
const ingredientParts = (line) => {
  const m = String(line).match(/^(.*?)\s*\(([^)]*)\)\s+([\s\S]+)$/);
  return m ? { volume: m[1].trim(), metric: m[2].trim(), name: m[3].trim() } : null;
};
const absolute = (src) => {
  if (!src) return "";
  if (/^https?:\/\//i.test(src)) return src;
  return SITE + (src.startsWith("/") ? src : `/${src}`);
};

const icon = (path) => `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
const ICON_PRINT = icon(`<path d="M6 9V3h12v6"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v7H6z"/>`);
const ICON_WA = icon(`<path d="M5 19l1.2-3.4A8 8 0 1 1 8.4 18.2L5 19z"/><path d="M9 10.2c.2 1.6 1.8 3.2 3.4 3.6"/>`);
const ICON_SHARE = icon(`<circle cx="18" cy="5" r="2.2"/><circle cx="6" cy="12" r="2.2"/><circle cx="18" cy="19" r="2.2"/><path d="M8 11.2l8-5.1M8 12.8l8 5.1"/>`);

function recipeJsonLd(r, url) {
  const n = r.nutrition || {};
  const nutrition = { "@type": "NutritionInformation", servingSize: "100 g" };
  if (n.calories) nutrition.calories = n.calories;
  if (n.protein) nutrition.proteinContent = n.protein;
  if (n.carbs) nutrition.carbohydrateContent = n.carbs;
  if (n.fat) nutrition.fatContent = n.fat;
  if (n.fiber) nutrition.fiberContent = n.fiber;
  const data = {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: r.title,
    author: { "@type": "Person", name: "Raj Subramanian" },
    description: blurb(r),
    url,
    recipeIngredient: r.ingredients,
    recipeInstructions: r.steps.map((text, i) => ({ "@type": "HowToStep", position: i + 1, text })),
    nutrition
  };
  if (r.titleTamil) data.alternateName = r.titleTamil;
  if (n.yield) data.recipeYield = n.yield;
  return data;
}

function recipePage(r, all) {
  const url = `${SITE}/recipes/${r.slug}`;
  const titleParts = String(r.title).match(/^(.*?)\s*\(([^)]+)\)\s*$/);
  const h1 = titleParts
    ? `${esc(titleParts[1])} <span class="rp-aka">(${esc(titleParts[2])})</span>`
    : esc(r.title);
  const description = blurb(r);
  const shareText = `${r.title}\n${url}`;
  const shareTextAttr = esc(shareText).replace(/\n/g, "&#10;");
  const wa = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  const image = absolute(r.photo || SHARE_IMAGE);
  const n = r.nutrition || {};
  const facts = [["Calories", n.calories], ["Protein", n.protein], ["Carbs", n.carbs], ["Fat", n.fat], ["Fiber", n.fiber]].filter(([, v]) => v);
  const album = typeof r.lightroom === "string" && /^https?:\/\//i.test(r.lightroom.trim()) ? r.lightroom.trim() : "";
  for (const line of r.ingredients) {
    if (!ingredientParts(line)) console.warn(`  ${r.slug}: ingredient has no volume (amount) form: ${line}`);
  }
  const ingredients = r.ingredients.map((line) => {
    const p = ingredientParts(line);
    if (!p) return `<li><span class="rp-plain">${esc(line)}</span></li>`;
    return `<li><span><span class="rp-vol">${esc(p.volume)}</span><span class="rp-met">${esc(p.metric)}</span></span><span class="rp-name">${esc(p.name)}</span></li>`;
  }).join("");
  const steps = r.steps.map((step, i) => `<li><span class="rp-num">${i + 1}</span><p>${esc(step)}</p></li>`).join("");
  const others = all.filter((o) => o.slug !== r.slug);

  const shareScript = `<script>
    (function () {
      var printBtn = document.getElementById("rpPrint");
      if (printBtn) printBtn.addEventListener("click", function () { window.print(); });
      var shareBtn = document.getElementById("rpShare");
      if (!shareBtn || !navigator.share) return;
      shareBtn.hidden = false;
      shareBtn.addEventListener("click", function () {
        navigator.share({
          title: shareBtn.getAttribute("data-title"),
          text: shareBtn.getAttribute("data-text"),
          url: shareBtn.getAttribute("data-url")
        }).catch(function () {});
      });
    })();
  </script>`;

  return documentPage({
    title: `${r.title} · Golu & Sweets`,
    description,
    path: `/recipes/${r.slug}`,
    active: "recipes",
    recipeSlug: r.slug,
    bodyClass: "site page-recipe",
    stylesheets: ["/recipe.css"],
    jsonLd: json(recipeJsonLd(r, url)),
    image,
    extraHead: `<meta name="author" content="Raj Subramanian">`,
    skipHref: "#recipe",
    skipLabel: "Skip to recipe",
    foot: shareScript,
    body: `<header class="rp-banner">
    <p class="eyebrow">Raj’s sweet kitchen</p>
    <h1>${h1}</h1>
    ${r.titleTamil ? `<p class="rp-tamil" lang="ta">${esc(r.titleTamil)}</p>` : ""}
    <p class="rp-byline">A recipe by Raj Subramanian</p>
  </header>

  <main class="rp-main">
    <div class="rp-toolbar" role="group" aria-label="Share or print this recipe">
      <button type="button" class="rp-action" id="rpPrint">${ICON_PRINT} Print</button>
      <a class="rp-action rp-action--wa" href="${wa}" target="_blank" rel="noopener noreferrer">${ICON_WA} WhatsApp</a>
      <button type="button" class="rp-action rp-action--share" id="rpShare" hidden data-title="${esc(r.title)}" data-text="${shareTextAttr}" data-url="${url}">${ICON_SHARE} Share</button>
    </div>

    <article class="rp-sheet rp" id="recipe">
      ${r.photo ? `<img class="rp-photo" src="${esc(r.photo)}" alt="${esc(r.title)}">` : "<!-- lightroom: paste a Lightroom shared-album URL into the lightroom field of this recipe's JSON. Photo files stay out of the repo. -->"}
      ${album ? `<p class="rp-album"><a href="${esc(album)}" target="_blank" rel="noopener noreferrer">Photographs in the Lightroom album</a></p>` : ""}
      ${r.lead ? `<p class="rp-lead">${esc(r.lead)}</p>` : ""}
      ${r.story.length ? `<div class="rp-story">${r.story.map((p) => `<p>${esc(p)}</p>`).join("")}</div>` : ""}
      <p class="rp-rule" aria-hidden="true"><span>✦</span></p>
      <div class="rp-layout">
        <section class="rp-ings" aria-labelledby="ings-${esc(r.slug)}">
          <h2 id="ings-${esc(r.slug)}">${esc(r.ingredientsTitle || "What you need")}</h2>
          <ul>${ingredients}</ul>
        </section>
        <section class="rp-steps" aria-labelledby="steps-${esc(r.slug)}">
          <h2 id="steps-${esc(r.slug)}">${esc(r.stepsTitle || "How I make it")}</h2>
          <ol>${steps}</ol>
          ${r.tip ? `<aside class="rp-tip"><p class="rp-tip-label">${esc(r.tipLabel || "Tip")}</p><p>${esc(r.tip)}</p></aside>` : ""}
          ${r.closing ? `<p class="rp-closing">${esc(r.closing)}</p>` : ""}
        </section>
      </div>
      ${facts.length || n.yield ? `<section class="rp-nutrition" aria-labelledby="nutri-${esc(r.slug)}">
        <h2 id="nutri-${esc(r.slug)}">${esc(n.basis || "Nutrition")}</h2>
        ${facts.length ? `<dl class="rp-facts">${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>` : ""}
        ${n.yield ? `<p class="rp-yield">${esc(n.yield)}</p>` : ""}
      </section>` : ""}
      <p class="rp-print-url">${esc(url.replace(/^https:\/\//, ""))}</p>
    </article>

    <nav class="rp-more" aria-label="More recipes">
      <p><a href="/golu#recipe-${esc(r.slug)}">On the Golu page</a> · <a href="/recipes">All recipes</a></p>
      ${others.length ? `<ul class="rp-also">${others.map((o) => `<li><a href="/recipes/${esc(o.slug)}">${esc(shortName(o.title))}</a></li>`).join("")}</ul>` : ""}
    </nav>
  </main>`
  }, all);
}

for (const r of recipes) {
  const dir = path.join(dist, "recipes", r.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), recipePage(r, recipes));
}

function applyChrome(filePath, opts) {
  let html = fs.readFileSync(filePath, "utf8");
  if (!html.includes("<!-- SITE_HEADER -->") || !html.includes("<!-- SITE_FOOTER -->")) {
    throw new Error(`Missing chrome markers in ${filePath}`);
  }
  html = html.replace("<!-- SITE_HEADER -->", header(opts, recipes));
  html = html.replace("<!-- SITE_FOOTER -->", footer(opts, recipes));
  fs.writeFileSync(filePath, html);
}

const copiedGolu = path.join(dist, "golu.html");
if (fs.existsSync(copiedGolu)) fs.rmSync(copiedGolu);

applyChrome(path.join(dist, "testimonials.html"), { active: "testimonials", skipHref: "#main" });

const photoAlbum = fs.existsSync(path.join(root, "content/photos.json")) ? JSON.parse(read("content/photos.json")) : {};
const photoAlbumUrl = typeof photoAlbum.lightroom === "string" && /^https?:\/\//i.test(photoAlbum.lightroom.trim()) ? photoAlbum.lightroom.trim() : "";
applyChrome(path.join(dist, "photos.html"), { active: "photos", skipHref: "#years" });
const photosPagePath = path.join(dist, "photos.html");
fs.writeFileSync(photosPagePath, fs.readFileSync(photosPagePath, "utf8").replace(
  "<!-- LIGHTROOM -->",
  photoAlbumUrl
    ? `<p class="hint"><a href="${esc(photoAlbumUrl)}">Photographs in the Lightroom album</a></p>`
    : "<!-- lightroom: paste a shared-album URL into the lightroom field of content/photos.json. The year gallery stays as it is. -->"
));

const years = Object.keys(photos).sort((a, b) => Number(b) - Number(a)).map((year) => ({ year, photos: photos[year] }));
const slides = homeSlides({ archana, blog, update, concert, posts });
const pageCtx = {
  recipes, posts, archana,
  carousel: carouselHtml(slides),
  thisYear: thisYearHtml(update, concert),
  dollStories: stories
};
fs.writeFileSync(path.join(dist, "index.html"), documentPage({
  title: HOME_TITLE,
  description: HOME_DESC,
  path: "/",
  active: "home",
  extraHead: HASH_REDIRECT,
  jsonLd: safeJson({
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Golu & Sweets",
    url: SITE + "/",
    description: HOME_DESC
  }),
  body: landingHtml(pageCtx),
  foot: `<script src="/carousel.js"></script>`
}, recipes));

const recipeNames = recipes.map((r) => r.title.replace(/\s*\([^)]*\)\s*$/, "")).join(", ");
const recipesDesc = recipeNames
  ? `Festival sweets from our kitchen: ${recipeNames}.`
  : "Festival sweets from our kitchen.";
fs.mkdirSync(path.join(dist, "recipes"), { recursive: true });
fs.writeFileSync(path.join(dist, "recipes", "index.html"), documentPage({
  title: "Recipes · Golu & Sweets",
  description: recipesDesc,
  path: "/recipes",
  active: "recipes",
  jsonLd: safeJson({
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Recipes",
    itemListElement: recipes.map((r, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: r.title,
      url: `${SITE}/recipes/${r.slug}`
    }))
  }),
  body: recipesIndexHtml({ recipes, intro: recipesIntro })
}, recipes));

const aboutDesc = (archana && archana.paragraphs && archana.paragraphs[0]) || "Navarathri and Golu in our home in Columbus, Indiana, since 2005.";
fs.mkdirSync(path.join(dist, "about"), { recursive: true });
fs.writeFileSync(path.join(dist, "about", "index.html"), documentPage({
  title: "About · Golu & Sweets",
  description: aboutDesc,
  path: "/about",
  active: "about",
  body: aboutHtml(archana)
}, recipes));

const storyNames = stories.map((s) => s.title).join(", ");
fs.mkdirSync(path.join(dist, "stories"), { recursive: true });
fs.writeFileSync(path.join(dist, "stories", "index.html"), documentPage({
  title: "Stories · Golu & Sweets",
  description: `Stories by Archana: ${storyNames}.`,
  path: "/stories",
  active: "stories",
  jsonLd: safeJson({
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Stories",
    itemListElement: stories.map((s, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: s.title,
      url: `${SITE}/stories/${s.slug}`
    }))
  }),
  body: dollStoriesIndexHtml(stories)
}, recipes));

for (const story of stories) {
  const dir = path.join(dist, "stories", story.slug);
  fs.mkdirSync(dir, { recursive: true });
  const lead = firstSentence([...(story.intro || []), ...(story.body || [])].find(Boolean) || story.title);
  const image = story.doll || story.card;
  fs.writeFileSync(path.join(dir, "index.html"), documentPage({
    title: `${story.title} · Golu & Sweets`,
    description: lead,
    path: `/stories/${story.slug}`,
    active: "stories",
    image: image ? SITE + image : undefined,
    jsonLd: safeJson({
      "@context": "https://schema.org",
      "@type": "Article",
      headline: story.title,
      author: { "@type": "Person", name: "Archana Rajkumar" },
      url: `${SITE}/stories/${story.slug}`
    }),
    body: dollStoryHtml(story),
    foot: `<script src="/gallery.js"></script>`
  }, recipes));
}

fs.mkdirSync(path.join(dist, "blog", "2012"), { recursive: true });
const blogLead = firstSentence(((blog.blocks || []).find((b) => b.type === "p") || {}).text || blog.title);
fs.writeFileSync(path.join(dist, "blog", "2012", "index.html"), documentPage({
  title: `${blog.title} · 2012 · Golu & Sweets`,
  description: blogLead,
  path: "/blog/2012",
  active: "golu",
  image: SITE + "/media/2012/golu-2012-1.jpg",
  jsonLd: safeJson({
    "@context": "https://schema.org",
    "@type": "Article",
    headline: blog.title,
    datePublished: "2012",
    author: { "@type": "Person", name: "Archana Rajkumar" },
    url: `${SITE}/blog/2012`
  }),
  body: blog2012Html(blog),
  foot: `<script src="/gallery.js"></script>`
}, recipes));

fs.mkdirSync(path.join(dist, "golu"), { recursive: true });
fs.writeFileSync(path.join(dist, "golu", "index.html"), documentPage({
  title: "Golu · Golu & Sweets",
  description: "Photographs of our Navarathri golu in Columbus, Indiana, year by year since 2005.",
  path: "/golu",
  active: "golu",
  body: goluIndexHtml({ years, festival })
}, recipes));

for (const y of years) {
  const dir = path.join(dist, "golu", y.year);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), documentPage({
    title: `Golu ${y.year} · Golu & Sweets`,
    description: `Photographs from our ${y.year} Navarathri golu.`,
    path: `/golu/${y.year}`,
    active: "golu",
    image: SITE + y.photos[0].src,
    body: yearHtml(y.year, y.photos),
    foot: `<script src="/gallery.js"></script>`
  }, recipes));
}

if (update && (update.paragraphs || []).length) {
  fs.mkdirSync(path.join(dist, "golu", "2026-update"), { recursive: true });
  fs.writeFileSync(path.join(dist, "golu", "2026-update", "index.html"), documentPage({
    title: `${update.title} · Golu & Sweets`,
    description: firstSentence(update.paragraphs[0]),
    path: "/golu/2026-update",
    active: "golu",
    image: update.photos && update.photos[0] ? SITE + update.photos[0].image : undefined,
    body: updateHtml(update),
    foot: `<script src="/gallery.js"></script>`
  }, recipes));
}

if (concert && concert.title) {
  fs.mkdirSync(path.join(dist, "golu", "music-night"), { recursive: true });
  fs.writeFileSync(path.join(dist, "golu", "music-night", "index.html"), documentPage({
    title: `${concert.title} · Golu & Sweets`,
    description: concert.subtitle || concert.title,
    path: "/golu/music-night",
    active: "golu",
    body: concertHtml(concert),
    foot: `<script src="/gallery.js"></script>`
  }, recipes));
}

for (const post of posts) {
  const dir = path.join(dist, "stories", post.slug);
  fs.mkdirSync(dir, { recursive: true });
  const description = storyDescription(post) || post.title;
  const image = post.cover ? ( /^https?:\/\//i.test(post.cover) ? post.cover : SITE + (post.cover.startsWith("/") ? post.cover : `/${post.cover}`) ) : undefined;
  fs.writeFileSync(path.join(dir, "index.html"), documentPage({
    title: `${post.title} · Golu & Sweets`,
    description,
    path: `/stories/${post.slug}`,
    active: "stories",
    image,
    jsonLd: safeJson({
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      datePublished: post.date || undefined,
      author: post.author ? { "@type": "Person", name: post.author } : undefined,
      image: image || (SITE + "/media/2026/img-0082.jpg"),
      url: `${SITE}/stories/${post.slug}`
    }),
    body: storyHtml(post)
  }, recipes));
}

const urls = [
  "/",
  "/golu",
  "/photos",
  ...years.map((y) => `/golu/${y.year}`),
  "/golu/2026-update",
  "/golu/music-night",
  "/blog/2012",
  "/recipes",
  ...recipes.map((r) => `/recipes/${r.slug}`),
  "/stories",
  ...stories.map((s) => `/stories/${s.slug}`),
  ...posts.map((p) => `/stories/${p.slug}`),
  "/about",
  "/testimonials"
];
fs.writeFileSync(path.join(dist, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
fs.writeFileSync(path.join(dist, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE}${u}</loc></url>`).join("\n")}\n</urlset>\n`);

console.log(`Built: ${stories.length} stories, ${recipes.length} recipes, ${testimonials.length} testimonials, ${Object.keys(photos).length} photo years, ${posts.length} posts`);
console.log(`Recipe pages: ${recipes.map((r) => "/recipes/" + r.slug).join(", ")}`);

