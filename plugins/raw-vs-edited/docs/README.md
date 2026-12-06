# Unedited originals (Raw vs Edited)

A saved photo can keep its **unedited original**, the JPEG straight from the camera, to compare with the edit. It's the **Raw vs Edited** plugin (`plugins/raw-vs-edited`), on by default: the pipeline keeps the original in the plugin's own file, and the portfolio shows it only on photos where it's marked to, on a minor page called **Raw vs Edited**.

It was the first plugin with a Photo page section of its own ([Plugin architecture](../../../docs/plugin-architecture.md)), so it's the example to copy for that.

## The Raw vs Edited plugin

Every part of the feature lives in `plugins/raw-vs-edited` ([Plugin architecture](../../../docs/plugin-architecture.md)):

- `be-pipeline`: the `rawvsedited` data kind (folder `raw-vs-edited/`, combined `RAWVSEDITED.json`) and `PUT` / `DELETE /api/raw-vs-edited/{id}`, which save or remove a photo's original file as a change waiting for Commit. Saving checks the key, the size and that the photo exists. Deleting a photo removes its original's file and, through the kind's `OriginalImage`, its JPEG and versions in R2.
- `client-pipeline`: the Photo page's **Original** section (a `photoSections` entry in its manifest) and `bucketKeys`, so Explore Bucket marks each original as the portfolio's.
- `portfolio`: the Raw vs Edited page, the photo viewer's split square button (in the `photo-viewer.buttons` slot) and the `virtual:raw-vs-edited` Vite module, which gives the shown originals.
- `shared`: `EditComparison` and `isPublishedOriginal`, which both apps' parts use.

Switched off, the section, the page and the button go away; the committed files stay as they are, dormant until it's switched back on.

> **Frontend analogy:** like moving a feature into its own lazily loaded route chunk with its own slice of the store: the app only knows the slot it plugs into.

## In the pipeline: the Photo page's Original section

The Photo page for a saved photo (`/exif?edit=<path>`) has an **Original** section (`?section=original`, the plugin's `components/OriginalSection.tsx`). Every card in it saves the original's own file, `raw-vs-edited/<photo ID>.json`, straight away, as a [change waiting for Commit](../../../docs/pending-changes.md); the photo's JSON isn't touched. A photo saved without an ID can't have one, since the file is named by it.

- **Unedited original** (or **Replace the unedited original** once there is one): choosing a JPEG reads its size (`POST /api/exif`), and **Upload original** uploads it (`POST /api/upload`) under the photo's own file name with `-original` after it, so its key is `photos/<hash>-dscf4800-original.jpg`, with every resized version and a Square Thumbnail as for any photo. It doesn't touch the photo's own image. Replacing the original starts its crop and pixelation over and takes it off the portfolio, since they were for the old one.
- **Original vs edited**: the two compared, as the portfolio draws them (see [The comparison](#the-comparison)), with **Show on the portfolio** and **Remove original**. Removing only removes its file; its images stay in R2, to delete from [Explore Bucket](../../../docs/explore-bucket.md), where every original in `RAWVSEDITED.json` (as the next Commit will have it) is marked like a photo.
- **The edit's crop**: for an edit cropped from the original, the part of the original the edit shows. It's a box in the edit's shape over the original: drag it to move it and its corner to size it, then **Save crop**. Until one is saved, it's the largest part of the original in the edit's shape, in its middle (all of it when the two are the same shape). **Largest in the middle** goes back to that.
- **Pixelate the original**: the [Face Pixelation](../../face-pixelation/docs/README.md) plugin's face editor on the original (through the `raw-vs-edited.original-faces` slot; with Face Pixelation off the card says to turn it on, and keeps its note and **Keep the original's areas as they are**), with **Find faces**, boxes, circles, keep areas and densities, remaking the original's versions with them (`POST /api/photos/bucket/versions` with the original's key). It starts with the photo's own pixelated areas **scaled from the edit into the crop** (each area's position and size times the crop's size over the edit's, plus the crop's corner; density, shape and turn stay the same), and **Add the photo's areas** adds them again after any changes. Faces the edit cropped out aren't on the photo, so box them here. The original JPEG itself isn't changed.

> **ELI5:** the edit is a photo of a smaller window in the original. To put a sticker over the same face on the original, measure where it sits in the small window, then find that spot in the bigger picture by the window's position and how much it was zoomed.

## Showing it on the portfolio

**Show on the portfolio** sets `showOnPortfolio`. The portfolio shows the original only when that's on **and** the original's areas were saved against the photo's areas as they are now (`matchedFaces` equals the photo's `faces`), so a face hidden on the edit is never shown on the original:

- A photo with no pixelated faces needs nothing more.
- A photo with pixelated faces needs **Pixelate every version** saved once on the original.
- When the photo's faces are pixelated again later, the original is held back until its areas are saved again (**Keep the original's areas as they are** saves them unchanged, after checking).

The rule is `isPublishedOriginal` in the plugin's `shared/src/utils/unedited-original.ts`, which both apps' parts use.

## Keeping it private

The original is in `RAWVSEDITED.json`, which the portfolio's app never imports. The plugin's `virtual:raw-vs-edited` Vite module (`plugins/raw-vs-edited/portfolio/vite.ts`) reads it at build time with the photos' `faces`, keeps only the originals the portfolio may show, and of those only their size, crop and resized versions, without the JPEG's address or key. So an original that isn't shown never reaches the built site. (The host's `private-photo-notes` plugin still strips any `original` left in a photo file from before the move.) It is still in the repository's files, like `images.full` (see [What isn't hidden](../../face-pixelation/docs/README.md#what-isnt-hidden)): anyone who can read the repository can find its JPEG.

> **Frontend analogy:** like a build step that tree-shakes a feature flag that's off: the data lives in the source, but only what the flag lets through is bundled.

## The comparison

`EditComparison` (`plugins/raw-vs-edited/shared/src/components/EditComparison.tsx`, imported by both apps' parts as `@servenup/raw-vs-edited-shared/…`) has three modes, picked with **Slider**, **Side by side** and **Switch**:

- **Slider**: the original over the edit, cut off at a line. Pressing anywhere on the photo moves the line there and it follows the pointer while held; the round grip on it is a slider the arrow keys move (Shift for 1%, Home and End for the ends). The original is on the left of the line.
- **Side by side**: the whole original and the edit next to each other, one above the other on a phone.
- **Switch**: one at a time, switched by clicking the photo or the **Edited** and **Original** buttons. Both stay loaded, so switching is instant.

The Slider and Switch draw the original's crop stretched to the edit's box, so the two line up.

## On the portfolio: Raw vs Edited

`/raw-vs-edited` (the plugin's `src/routes/raw-vs-edited/index.tsx`) is a minor view, listed in the site menu's small links only once at least one photo's original is shown there, which the plugin's manifest tells from `virtual:raw-vs-edited`. It lists the photos with a shown original, newest first, each as a square split down the middle (original on the left), and `?photo=<id>` opens one compared with its original, with the mode kept as `?mode=side` or `?mode=switch`. The photo viewer has a button for it (a split square, in the `photo-viewer.buttons` slot) on photos with a shown original.

## The file

Each photo's original is one file, `raw-vs-edited/<photo ID>.json`, which Commit combines into `RAWVSEDITED.json`:

```json
{
  "id": 281,
  "file": "DSCF4800.jpg",
  "width": 6240,
  "height": 4160,
  "images": { "full": "…-original.jpg", "key": "photos/…-original.jpg", "large": "…?faces=m1", … },
  "showOnPortfolio": true,
  "crop": { "x": 312, "y": 208, "width": 5616, "height": 3744 },
  "faces": [{ "x": 1200, "y": 600, "width": 80, "height": 80, "blocks": 8 }],
  "matchedFaces": [{ "x": 100, "y": 50, "width": 40, "height": 40, "blocks": 8 }]
}
```

Only photos with an original have a file. `crop`, `faces` and `matchedFaces` are left out until they're saved. `faces` is in the original's own pixels, as the photo's `faces` are in the edit's.
