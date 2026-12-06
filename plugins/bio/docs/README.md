# Bio

`/bio`, **Bio** at the end of **Publish** in the sidebar, is where the bio the portfolio shows about you is written, with its photos in the order it shows them. The portfolio's own **Bio** page (`/bio`) shows it, and the site menu lists it, while the bio has any text or photos and the plugin is on.

It was the first plugin with photo data of its own and a portfolio part ([Plugin architecture](../../../docs/plugin-architecture.md)), so it's the example to copy for that.

## A plugin

Bio is a plugin (`plugins/bio/`, [Plugin architecture](../../../docs/plugin-architecture.md)), on by default, so **Settings → Plugins** can switch it off. While it's off, the pipeline's Bio page is **Page not found** and leaves the sidebar, its routes answer 404, and, once the switch is committed, the portfolio's Bio page is Not found and leaves the site menu. The bio file stays: Commit keeps combining it, and deleting a photo still takes it off the bio, so switching Bio on again brings it back as it was.

- `plugins/bio/be-pipeline/`: registers the plugin with its data kind (`bio`, `bio/ALLBIO.json`) and its two routes, which check the bio (`bio.go`) and save it through `Services.Data`, and upload a self-portrait through `Services.Pictures` (`bio_routes.go`).
- `plugins/bio/client-pipeline/`: the Bio page (`src/routes/bio/`) and its sidebar link in the `sidebar.publish` slot.
- `plugins/bio/portfolio/`: the portfolio's Bio page (`src/routes/bio/`), its site menu entry (`src/index.ts`), and `vite.ts`, which reads the bio when the site is built (below).

[Describe my style](../../../docs/describe-style.md), which used to sit under Bio, is a core page under [Prompts](../../../docs/prompts.md).

## The text

**Bio** is the bio itself, written in [Markdown](https://commonmark.org/help/), with each line break kept as written, as the portfolio's other Markdown is. **Preview** shows it rendered, and **Write** goes back to the box.

## The photos

Under **Photos**, the bio's photos are lined up in the order the bio shows them, numbered from 1. Drag a photo to another place, or move it one place with its arrows; the **×** takes it off the bio. A photo can be one of two kinds, mixed in any order:

- **Self-portraits**, marked **Bio only**. They aren't photo files, so they never show up on any other page of the portfolio or the pipeline (the Gallery, the Grid, albums, the map…). **Upload self-portraits** picks one or more pictures (a JPEG, PNG, WEBP, AVIF, GIF, BMP or TIFF of up to 50 MB), and each is added at the end once it's uploaded. The box under each one is its alt text.
- **Portfolio photos**, marked **Portfolio photo**: any photo file, which stays everywhere else on the site too. The **Photos** drawer beside the bio lists them like the [Photo Book's](../../books/docs/photo-drawer.md), with a search, **Show photos already on the bio** (off at first, so each is added once) and the portfolio Grid's filters. Click a photo to add it at the end, or drag it onto the bio's photos. The drawer leaves out the [Undecided](../../../docs/photos-in-flight.md#undecided) photos.

## Uploading a self-portrait

Choosing a self-portrait (`POST /api/bio/portrait` → `POST /bio/portrait`, a multipart form with the file as `image`) puts it in R2 right away, as the [gear pictures](../../gear-photos/docs/README.md#the-picture-and-its-sized-version) are, since the bio file only points at it. The backend turns it upright and saves two WEBP versions at quality 90: `bio/<hash>-<name>.webp`, at most 1800px on its long edge, the one the bio will show, and `bio/<hash>-<name>-small.webp`, at most 500px, for the page's tiles. The hash is of the uploaded file, so a new picture never takes an old one's link. The picture as uploaded isn't kept, so nothing from its EXIF, such as where it was taken, ends up in the public bucket. Taking a self-portrait off the bio leaves its versions in R2.

> **Frontend analogy:** like a profile page's own image uploads, which go straight to a CDN and come back as URLs to keep in the profile's JSON, instead of becoming posts in the feed.

## The file

The bio is one file, `bio/bio.json`, and **Commit** combines it into `bio/ALLBIO.json` (a list with the one bio in it), as it does the other [changes waiting for Commit](../../../docs/pending-changes.md). The combined list isn't named `BIO.json`, since the pipeline tells a kind's files from its combined list ignoring case, as macOS and Windows do, so `bio.json` would be taken for the list and never combined. Every change on the page is saved (`PUT /api/bio/bio` → `PUT /bio/{id}`) under a second after the last one, so typing saves once; the note beside **Photos** says **Saving…** until it has, and **Saved for Commit** after.

```json
{
  "id": "bio",
  "text": "# Hi, I'm Emily\n\nI photograph **cities**, trains and the people in them.",
  "photos": [
    {
      "portrait": {
        "image": "https://cdn.servenupphotos.net/bio/1a2b3c4d5e6f-me-in-seoul.webp",
        "small": "https://cdn.servenupphotos.net/bio/1a2b3c4d5e6f-me-in-seoul-small.webp",
        "width": 1200,
        "height": 1800,
        "alt": "Me holding a camera on a Seoul street"
      }
    },
    { "photo": "apps/portfolio/src/data/photos/DSCF4800.json" }
  ]
}
```

- **`id`** is always `bio`: there's one bio.
- **`text`** is the bio in Markdown, up to 20,000 characters.
- **`photos`** are in the order the bio shows them, up to 200. Each has either **`photo`**, a portfolio photo's file path, or **`portrait`**, a self-portrait: the links of its two versions, the large one's **`width`** and **`height`** in pixels, and its **`alt`** text (up to 1000 characters, or `""`). A photo can be on the bio once.

`plugins/bio/client-pipeline/src/routes/bio/-utils/bio.ts` makes the changes (`addPortrait`, `moveBioPhoto`, …), `plugins/bio/be-pipeline/bio.go` checks the file, and the host's `Services.Data` saves it; `apps/be-pipeline/internal/storage/pictures.go` makes the self-portraits' versions.

## On the portfolio

The portfolio's **Bio** page (`/bio`) shows the bio's text, rendered from Markdown as album text is, then its photos in order, three or four to a row: each portfolio photo opens in the lightbox, and each self-portrait is shown as a picture of its own. A portfolio photo the portfolio doesn't show (a Lower Tier one, say) is left out.

The bio's photos point at photo files by path, which the portfolio's photo list doesn't keep, so `plugins/bio/portfolio/vite.ts` reads the bio when the site is built: it gives the page `virtual:bio`, the bio with each portfolio photo turned into its ID (read from its photo file), and `hasBio`, whether it has any text or photos. Locally, `bio/ALLBIO.local.json` from `pnpm photos:local` wins over the committed list, so the bio's changes waiting for Commit show.

While `hasBio` is false, the site menu leaves **Bio** out and `/bio` is Not found.

> **Frontend analogy:** `virtual:bio` is like a `getStaticProps` that runs once at build time: the page gets ready-made data and never fetches the bio or its photo files in the browser.
