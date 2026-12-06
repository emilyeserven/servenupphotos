# Photo, album, tag and genre data

The portfolio's data lives in `apps/portfolio/src/data` (the **Data folder** in Settings), one JSON file per thing:

| What              | File                         | Combined by **Commit** into        |
| ----------------- | ---------------------------- | ---------------------------------- |
| Photos            | `photos/<PHOTONAME>.json`    | `photos/ALLPHOTOS.json`            |
| Albums            | `albums/<ALBUM_ID>.json`     | `albums/ALLALBUMS.json`            |
| Places            | `places/<PLACE_ID>.json`     | `places/PLACES.json`               |
| Place areas       | `places/<PLACE_ID>.geo.json` | Not combined: loaded one by one    |
| Localizations     | `localizations/<ID>.json`    | `localizations/LOCALIZATIONS.json` |
| Caption templates | `captions/<ID>.json`         | `captions/CAPTIONS.json`           |

The pipeline reads a photo's JSON untyped, by field name. The names it uses are constants, each with a note on what the field holds, in `apps/client-pipeline/src/utils/photo-fields.ts`; import them rather than typing a name again.

A photo can have several tags and is usually in one album (more is allowed, but the pipeline warns), and an album or tag can have many photos: each album and tag file lists its photos in `photos`, the IDs of its photos in order of ID, such as `[3, 12, 40]`, and the photo JSON doesn't list them; the pipeline and portfolio give each photo its `albums` and `tags` from them, as they do its genres (see [Where albums are kept](../plugins/albums/docs/README.md#where-albums-are-kept) and the [Tags plugin](../plugins/tags/docs/README.md#where-tags-are-kept)). A tag file is `{ "id", "name", "description", "photos" }` and an album file `{ "id", "name", "description", "parent", "photos" }`, each named by its ID. An album file may also have `order`, its place among the albums (1 first), and `spotlightZones`, the spots on the portfolio that show its photos, such as `["homepage"]`, with `spotlightOrientation` saying which photos each puts first, such as `{ "grid-header": "none" }` (see [Site Spotlight](../plugins/site-spotlight/docs/README.md)); see [Albums and Tags](albums-and-tags.md#order). Its `photoOrder` lists photo IDs in the order the portfolio shows the album's photos, such as `[12, 3, 40]`; see [Photo order](albums-and-tags.md#photo-order). Its covers and its page's rows of photos and text aren't in its file but in the Album Layouts plugin's own `album-layouts/<album ID>.json`; see [Its files](../plugins/album-layouts/docs/README.md#its-files). Its `hidden`, when `true`, keeps it and the albums inside it off the portfolio's album lists and pages; see [Showing or hiding on the portfolio](albums-and-tags.md#showing-or-hiding-on-the-portfolio). A [Smart Album](../plugins/smart-albums/docs/README.md)'s rules aren't in its file but in the Smart Albums plugin's own `smart-albums/<album ID>.json`. An album's `parent` is the ID of the one album it sits inside, or `null` for a top-level album; the pipeline never lets an album end up inside itself. A tag file may have a `parent` too: the ID of a more general tag it's a kind of (see [Parent tags](albums-and-tags.md#parent-tags)), missing or `null` at the top, and a `favorite`, `true` for a [favorite tag](albums-and-tags.md#favorite-tags) and missing or `false` otherwise. A photo's [photographic genres](../plugins/genres/docs/README.md) aren't in its JSON: each genre file is like a tag's plus `photos`, the IDs of its photos, such as `[3, 12, 40]`, and the pipeline and portfolio give each photo its `genres` from them (see [On a photo](../plugins/genres/docs/README.md#on-a-photo)). A genre file may also have a `parent`, the ID of the broader genre it's a [subgenre](../plugins/genres/docs/README.md#subgenres) of, and an `order`, its place among the genres (1 first), both set on Reorganize Genres. Albums, tags and genres share one set of IDs and names, compared ignoring case, so an album, a tag and a genre never mean the same thing.

## Photo IDs

Each photo JSON starts with an `id`: a whole number, unique among the photos, which the portfolio's links use to open a photo (`/grid?photo=12`). A new photo gets one more than the highest ID in the photo files as the next Commit will have them, pending changes included. Older files without one get theirs from **Missing fields** on [Update Data](update-data.md), counting up from the highest ID in the order the files were created. Until then the portfolio numbers them after the highest ID by their place in `ALLPHOTOS.json`, which changes as photos are added, so links to them don't last.

## Date taken

A photo's date is its EXIF `createDate` (as exiftool writes it, `"2016:12:23 22:07:39"`), or else `customCreateDate`, written on the Photo page and in Edit Photo under **Title** as **Date taken → Custom date**. The custom one wins, and the EXIF one is kept as it is. The portfolio leaves out photos with neither on every view (it orders and groups photos by date), so a photo whose EXIF has no date, such as a phone photo saved by an app that strips it, needs a custom one to show. The section starts open when the EXIF has no date. When the file name has the date in it, as phones write them (`IMG_20161223_220739_041`, `PXL_20230101_123456789`, `Screenshot_2016-12-23-22-07-39`), it offers **Use Dec 23, 2016, 10:07:39 PM from the file name** in one click. New photos get `"customCreateDate": null`, and **Update Data → Missing fields** adds it to older ones. The pipeline's own checks, such as a duplicate photo's `file`, `gpsPosition` and `createDate`, still use the EXIF date. To fix a whole day of photos taken after crossing timezones, see [Times across timezones](timezone-shift.md).

> **Frontend analogy:** like a `defaultValue` the user can override: `customCreateDate ?? createDate`, with the file name as a suggested value.

## Date added

A photo's `addedDate` is when it went on the portfolio, as a UTC time such as `"2026-10-25T04:10:22Z"`. It's set by the pipeline when the photo stops being a [draft](drafts.md): the save that gives it a title, or for a photo that's saved with a title (or with untitled photos kept out of drafts), the save that makes its file. A draft's is `null`. Once set it's kept, even if the photo becomes a draft again and gets a title later. Older files without it get it from **Update Data → Missing fields**, which dates each one by the commit that first added its file to the repository (a draft gets `null`, and is dated when it gets a title). The portfolio's Grid can sort by it (**Recently Added**), its Table has an **Added** column, and the pipeline's Gallery sorts by it with **Sort → Date added**.

> **Frontend analogy:** like a `publishedAt` next to a post's `createdAt`: the post can exist for weeks as a draft, but `publishedAt` is stamped the first time it goes live, and a "Recently added" list sorts by that.

## Places, spotlights and posts

A photo's places list where it was taken, each a place ID and how the photo relates to it, kept in the Places plugin's `places-photos/<photo id>.json` rather than the photo's JSON ([Where a photo's places are kept](../plugins/places/docs/a-photos-places.md#where-a-photos-places-are-kept)), and `LOCALIZATIONS.json` notes how countries, cities and places are written and said; see [Places and Localizations](../plugins/places/docs/README.md). A photo's `exifOriginals` keeps the EXIF values that a plugin's field rules (or its custom lens) replaced; see [Field rules](plugin-architecture.md#how-plugins-load). The [Custom Lenses](../plugins/lenses/docs/README.md) plugin's `lenses/LENSES.json` holds the custom lenses, and its `lenses-photos/<photo id>.json` each photo's lens, rather than the photo's JSON; `manualAperture`, a photo field, marks a photo whose aperture is manual or unknown; see [Custom Lenses](../plugins/lenses/docs/README.md). `CAPTIONS.json` holds the templates the Photo page's **Generate** fills in to write a social media post's caption; see [Caption Templates](caption-templates.md).

A photo's `spotlightZones` and `websiteSpotlight` are left from when spotlight zones listed photos. The zones list albums instead (see [Publish](../plugins/site-spotlight/docs/README.md)), and the photos that were on the homepage were moved into the **Homepage Spotlight** album, which the Homepage zone shows. `websiteSpotlight` still puts those photos first in an album without a [photo order](albums-and-tags.md#photo-order), in their old order; `spotlightZones` isn't read.

A photo's `socialPosts` lists its posts on social media, each with its platform, status (`planned` or `scheduled`), date, link, caption and hashtags; see [Publish](publish/social-media-posts.md). Older files may be missing it, which means none.

Plugins keep kinds of photo data of their own, such as the Instagram plugin's calendar days or a Photo Set's photos, which Commit combines the same way. `scripts/data-kinds.json` lists each with the plugin it belongs to (`"plugin": "<id>"`), and each plugin's own docs (`plugins/<id>/docs/README.md`, see [A plugin's docs](plugin-architecture.md#a-plugins-docs)) say what its files hold. A photo's JSON never holds a plugin's data: a plugin's files name photos by ID.

Each plugin switched in **Settings → Plugins** is `plugins/<id>.json`, `{ "id": "bio", "enabled": false }`, combined into `plugins/PLUGINS.json`, which the portfolio's build reads to leave out the plugins that are off; a plugin with no file is on. See [Plugin architecture](plugin-architecture.md#the-portfolio).

Each Grid view switched in **Settings → Grid views** is `grid-views/<view>.json`, `{ "id": "natural", "enabled": false }`, combined into `grid-views/GRIDVIEWS.json`, which the portfolio reads to leave out the views that are off; a view with no file is on. See [Portfolio Grid](../plugins/grid/docs/grid.md#switching-views-off).

A photo's `reEdit` marks it to edit again, with a reason and the day it was marked, or is `null`; see [Re-editing a photo](replace-image.md).

A photo's `lowerTier` is `true` when it's a Lower Tier photo, and left out (or `null`) otherwise; see [Lower Tier photos](lower-tier.md).

A photo's `altText` describes what it shows for screen readers, and the portfolio uses it as its images' `alt`, or `null` until it's written; see [Alt text](alt-text.md).

A photo's `colors` is its color summary, as the EXIF page's Colors tab shows it: the `average` color (hex, CIELAB and HCL), the share of the photo in each of 12 hue `buckets`, the `neutrals` (blacks, grays and whites) by lightness, and the mean `lightness` and `chroma`, and `peakChroma`, the chroma the most vivid tenth of its pixels reach (the 90th percentile), so a muted photo with a small vivid part still scores high. New photos get it when they're saved after uploading to R2 (see [Saving photo data to GitHub](saving-to-github.md)), and older files once Update Data's **Colors** has read it; see [Update Data](update-data.md).

A photo's `faces` lists the areas pixelated on its versions, each `{ x, y, width, height, blocks }` with `shape`, `edge`, `rotation` and `keep` when set, so the Photo page's **Pixelate faces** card can edit them again; it's left out when none are. See [Pixelating faces](../plugins/face-pixelation/docs/README.md#saving).

A photo's `perceptualHash` is 16 hex digits fingerprinting what it looks like, read from its Small version, so photos that look nearly the same can be put in a compare group together; see [Near duplicates](../plugins/compare/docs/README.md#near-duplicates). New photos get it when they're saved, and older files from **Find near duplicates** on the Compare page (`POST /api/data/perceptual-hashes`). It stays a photo field, since it describes the photo itself, while the groups it leads to are the Compare plugin's. Like `colors`, it isn't one of the fields Missing fields adds.

A photo's `r2ExifEdits` lists each time fields were written into its original's EXIF in R2 (after the same change was made in Lightroom), with each field's old and new value; only photos edited that way have it, and the portfolio's build leaves it out. See [EXIF in R2](r2-exif.md).

> **Frontend analogy:** it's a normalized store, like a Redux slice keyed by ID: each album and tag holds only the IDs of its photos, and each album or tag is stored once, so renaming one later changes a single file.
