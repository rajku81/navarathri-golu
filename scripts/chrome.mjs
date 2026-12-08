// Shared masthead, footer, and document shell for generated pages.
export const SITE = "https://www.goluandsweets.com";
export const SHARE_IMAGE = "/media/2026/img-0082.jpg";

export const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export const safeJson = (v) => JSON.stringify(v).replace(/</g, "\\u003c");

export const fontLinks = `<link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,600;1,9..144,500&family=Noto+Sans+Tamil:wght@500;600&family=Source+Sans+3:ital,wght@0,400;0,600;1,400&display=swap" rel="stylesheet">`;

const icons = `<link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">`;

const ICON_MENU = `<svg class="nav-toggle__open" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>`;
const ICON_CLOSE = `<svg class="nav-toggle__close" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>`;
const ICON_CHEVRON = `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>`;

const shortName = (t) => String(t).replace(/\s*\([^)]*\)\s*$/, "");

function mark(active, name, recipeSlug) {
  if (name === "recipes" && active === "recipes" && !recipeSlug) return ' aria-current="page"';
  if (name !== "recipes" && active === name) return ' aria-current="page"';
  return "";
}

const NAV = [
  ["home", "/", "Home"],
  ["golu", "/golu", "Golu"],
  ["recipes", "/recipes", "Recipes"],
  ["stories", "/stories", "Stories"],
  ["about", "/about", "About"]
];

export function header(opts, recipes) {
  const { active = "", recipeSlug = "", skipHref = "#main", skipLabel = "Skip to content" } = opts || {};
  const onRecipeSection = active === "recipes";
  const items = NAV.map(([key, href, label]) => {
    if (key !== "recipes") {
      return `<li><a href="${href}"${mark(active, key, recipeSlug)}>${label}</a></li>`;
    }
    const links = (recipes || []).map((r) => {
      const here = recipeSlug === r.slug ? ' aria-current="page"' : "";
      return `<li><a href="/recipes/${esc(r.slug)}"${here}>${esc(shortName(r.title))}</a></li>`;
    }).join("");
    return `<li class="has-sub${onRecipeSection ? " is-section" : ""}">
        <div class="sub-row">
          <a href="/recipes"${mark(active, "recipes", recipeSlug)}>Recipes</a>
          <button type="button" class="sub-toggle" aria-expanded="false" aria-controls="recipes-menu" aria-haspopup="true">
            <span class="visually-hidden">Show recipes</span>${ICON_CHEVRON}
          </button>
        </div>
        <ul id="recipes-menu" class="submenu">
          <li class="submenu__all"><a href="/recipes">All recipes</a></li>
          ${links}
        </ul>
      </li>`;
  }).join("");

  return `<a class="skip" href="${esc(skipHref)}">${esc(skipLabel)}</a>
<header class="site-header">
  <div class="site-bar">
    <a class="wordmark" href="/">Golu <em>&amp;</em> Sweets</a>
    <button type="button" class="nav-toggle" aria-expanded="false" aria-controls="site-menu">
      ${ICON_MENU}${ICON_CLOSE}
      <span class="nav-toggle__label">Menu</span>
    </button>
    <nav class="site-nav" id="site-menu" aria-label="Primary">
      <ul class="site-nav__list">
        ${items}
      </ul>
    </nav>
  </div>
</header>`;
}

export function footer(opts, recipes) {
  const { active = "", recipeSlug = "" } = opts || {};
  const links = [
    ...NAV.map(([key, href, label]) => `<li><a href="${href}"${mark(active, key, recipeSlug)}>${label}</a></li>`),
    `<li><a href="/testimonials"${mark(active, "testimonials", recipeSlug)}>Testimonials</a></li>`
  ].join("");
  // recipes is unused in the footer list; kept so callers can pass the same args as header().
  void recipes;
  return `<footer class="site-footer">
  <div class="site-footer__inner">
    <div>
      <a class="wordmark wordmark--footer" href="/">Golu <em>&amp;</em> Sweets</a>
      <p class="site-footer__place">Columbus, Indiana · Navarathri since 2005</p>
    </div>
    <nav aria-label="Footer">
      <ul class="site-footer__list">
        ${links}
      </ul>
    </nav>
    <p class="site-footer__credit">Words by Archana Rajkumar · Photographs © Raj Subramanian · Recipes by Raj Subramanian</p>
  </div>
</footer>`;
}

export function documentPage({
  title,
  description,
  path,
  active,
  recipeSlug = "",
  bodyClass = "site",
  stylesheets = [],
  jsonLd = "",
  extraHead = "",
  image = SITE + SHARE_IMAGE,
  body,
  skipHref = "#main",
  skipLabel = "Skip to content",
  foot = ""
}, recipes) {
  const url = SITE + (path === "/" ? "/" : path);
  const sheets = stylesheets.map((href) => `<link rel="stylesheet" href="${href}">`).join("\n  ");
  const ld = jsonLd ? `<script type="application/ld+json">${jsonLd}</script>` : "";
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${url}">
  ${icons}
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:image" content="${esc(image)}">
  <meta property="og:url" content="${url}">
  <meta property="og:type" content="${path.startsWith("/recipes/") || path.startsWith("/stories/") ? "article" : "website"}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${esc(image)}">
  <meta name="theme-color" content="#f3eee6">
  ${fontLinks}
  <link rel="stylesheet" href="/site.css">
  ${sheets}
  ${ld}
  ${extraHead}
</head>
<body class="${bodyClass}">
  ${header({ active, recipeSlug, skipHref, skipLabel }, recipes)}
  ${body}
  ${footer({ active, recipeSlug }, recipes)}
  <script src="/site.js"></script>
  ${foot}
</body>
</html>
`;
}
