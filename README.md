# Navarathri · Our Golu

Our family's Navarathri and Golu website. All writing is Archana's.

## Adding things from your phone (no computer needed)

1. Open **https://app.pagescms.org** in Safari and sign in with GitHub.
   (Tip: Share → Add to Home Screen, so it opens like an app.)
2. Pick this site, then:
   - **Blog posts** → **Add entry**: title, date, cover photo, more photos, write the post, **Save**.
   - **Photos by year** → open a year (or **Add entry** for a new year) → add photos → **Save**.
   - **Golu doll stories** → add or edit a doll story.
3. The website updates by itself in about a minute.

iPhone photos are shrunk automatically after upload (and HEIC photos are converted to JPEG),
so you can upload straight from the camera roll.

## Year-round posts

Raj or Archana can add a post any time of year from **https://app.pagescms.org**. It does not have to be Navarathri.

1. Sign in with GitHub and open this site.
2. Choose **Blog posts**, then **Add entry**.
3. Fill in:
   - **Title** — the headline
   - **Date** — the day the post should show
   - **Cover** — the photo at the top
   - **Body** — the writing
4. Press **Save**. The website updates by itself in about a minute.

**More photos** is optional. Turn on **Draft** to keep a post off the site until it is ready. A post appears on the home page only after it is saved and it is not a draft.

## How it fits together

| Folder | What's in it |
|---|---|
| `content/blog-2012.json` | Archana's 2012 Navarathri note, word for word. Shown at `/blog/2012`. |
| `content/stories/` | Archana's eight doll stories. Each file is a page at `/stories/{name}`. |
| `content/years/` | Photo list for each year. The Photos page shows them in the year gallery. |
| `content/photos.json` | Empty `lightroom` field. Paste a shared-album URL there later; the year gallery stays as it is. |
| `content/posts/` | Year-round notes (Markdown, edited in Pages CMS). A published post is added to `/stories` and to the home carousel. |
| `content/recipes/` | Raj's recipes. Each file becomes a page at `/recipes/{name}`. `lightroom` is where a Lightroom shared-album link goes later; photo files stay out of the repo. |
| `media/` | All photos |
| `public/golu.html` | Earlier single-page exhibit. The live Golu section is generated as year pages. |
| `public/` | Shared design: `site.css`, `styles.css`, `app.js` |
| `scripts/build.mjs` | Builds the site into `dist/` (Vercel runs this). The landing page, `/recipes`, `/stories`, and `/about` are generated here. |
| `scripts/optimize-images.mjs` | Shrinks uploaded photos (GitHub runs this) |
| `.pages.yml` | Settings for the phone editor (Pages CMS) |

## On a computer

```
npm install
npm run preview     # builds and serves at http://localhost:8765
```

Add a whole folder of photos sorted into year folders (2005, 2006, …):

```
python3 tools/add_photos.py "/path/to/folder/with/year/folders"
```
