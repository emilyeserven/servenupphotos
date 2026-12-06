# Gear Pictures

The Gear Photos plugin (`plugins/gear-photos`, see [Plugin architecture](../../../docs/plugin-architecture.md)) adds `/gear-photos`, **Gear Pictures** under **Configuration** in the sidebar, which gives a camera or lens its own picture and a few words about it. The portfolio's **Gear & settings** filter shows the picture in place of its drawing of that kind of camera (a DSLR, mirrorless, compact or phone) or of the lens, at the top of the **(i)** info pane for a camera or lens, with the description under its name (see [Filters](../../../docs/portfolio-filters.md)). The old `/gear-pictures` link opens `/gear-photos`.

It was the first plugin with portfolio slots ([Plugin architecture](../../../docs/plugin-architecture.md)), so it's the example to copy for that.

## The plugin's slots

The info pane, which the portfolio and the pipeline's Gallery share (`shared/components/gear-info.tsx`), has two slots: `gear-info.picture` above the camera's or lens's name and `gear-info.description` under it. The shared pane can't import either app's `<Slot>`, so each app's `__root.tsx` wraps its pages in `GearInfoSlotProvider` (`shared/components/gear-info-slot.tsx`) with a function that draws its own `<Slot>` for each place. The plugin fills them with the picture, or the drawing when the camera or lens has none, and the description. In the portfolio they read `GEARPHOTOS.json` (or `GEARPHOTOS.local.json`) when the site is built; in the Gallery they read the files as the next Commit will have them. With the plugin switched off both places stay empty: the pane shows the name and details only, with no picture and no drawing. The files stay in the data folder, dormant, until it's switched on again.

> **Frontend analogy:** the shared pane is like a layout component with two `children`-style render props; each app passes in what goes there, and the plugin is the only thing that ever fills them.

> **Frontend analogy:** it's an avatar for each camera and lens. The photos keep naming their camera as text, and `GEARPHOTOS.json` is a lookup from that name to an image URL, like a `users` map that a comment's `authorName` is looked up in to show a profile picture, with the generated drawing as the fallback avatar.

## The file

Each camera's or lens's picture is one file, `gear-photos/<id>.json`, and **Commit** combines them into `gear-photos/GEARPHOTOS.json` the way it combines the custom lenses into `LENSES.json`:

```json
{
  "id": "camera-fujifilm-x-t5",
  "kind": "camera",
  "name": "Fujifilm X-T5",
  "image": "https://cdn.servenupphotos.net/gear/0a1b2c3d4e5f-x-t5.webp",
  "original": "https://cdn.servenupphotos.net/gear/originals/9a8b7c6d5e4f-x-t5.jpg",
  "crop": { "x": 0.05, "y": -0.1, "width": 0.9, "height": 1.35, "fill": "white" },
  "subject": { "x": 0.1, "y": 0.2, "width": 0.8, "height": 0.6 },
  "description": "My everyday camera since 2024."
}
```

- **`kind`** is `camera` or `lens`.
- **`name`** is the camera or lens exactly as the photo files name it, after the [camera overrides](../../camera-overrides/docs/README.md) and [custom lenses](../../../docs/custom-lenses.md), so it matches the filter's choices (ignoring case). Only one file can be for a camera, or for a lens, by name. The ID is `camera-` or `lens-` and the name, made when the file is first saved.
- **`image`** is the link in R2 of the picture's crop, the version the portfolio shows, or `""` to keep the drawing. **`description`** is up to 1000 characters, or `""`. A file needs one of them.
- **`original`** is the link of the picture as it was uploaded, and **`crop`** the part of it that `image` shows, as fractions of the original's width and height. A crop can reach past the original's edges (a negative `x`, or a `width` over 1), and `fill` says what fills that room: `"white"`, or transparent when it's missing. Files saved before crops have only `image`; the page crops that picture as their original.
- **`subject`** is the box around the camera or lens in `original`, found when it was uploaded, which **Fit to limits** fits inside the limit lines. It's missing for pictures uploaded before boxes were found.

Saving or removing one (`PUT /api/gear-photos/<id>` → `PUT /gear-photos/{id}`, `DELETE /api/gear-photos/<id>` → `DELETE /gear-photos/{id}`) is a [change waiting for Commit](../../../docs/pending-changes.md), counted by the sync button as a gear picture. Photos in Flight lists the files under **Gear pictures**. Locally, `pnpm photos:local` also makes `GEARPHOTOS.local.json`, which the portfolio uses in place of the committed file.

## The picture and its sized version

The page calls a picture's crop its **sized** version: every one comes out exactly 267 × 200, and the portfolio shows only sized pictures, at exactly that size, so they all match. A file whose picture isn't sized yet (one saved before sizing, with no `crop`) shows the drawing in the portfolio until it's sized.

The crop is a normalizer: pictures come from store pages in any size, shape and format, and every crop comes out the same 267 × 200 WEBP with the gear the same size and place in it.

Choosing a picture (`POST /api/gear-photos/image` → `POST /gear-photos/image`, a multipart form with the file as `image`) uploads it to R2 at once, like a photo, since the file only points at it. It can be a JPEG, PNG, WEBP, AVIF, GIF, BMP or TIFF of up to 20 MB, of any size or shape. The backend keeps it as it is, under `gear-photos/originals/<hash>-<name>.<ext>`, and answers with its link, its size upright, and its **subject**: the box around everything that isn't plain background. It shrinks the picture to 400px, takes the average of its four corners as the background, and counts a pixel as background when it's (nearly) see-through or within 24 of that color in every channel, so a store page's white, a faint shadow on it, or a transparent PNG's nothing are all trimmed. A picture with no plain background is its own subject. The page then cuts its first crop: the subject as big as fits inside the [limit lines](#the-page), centered between them, with white around it.

Cutting a crop (`POST /api/gear-photos/crop` → `POST /gear-photos/crop`, with `{ "original": <link>, "crop": { … } }`) reads the original back from R2, turns it upright, cuts the crop out, fills the room past its edges (and behind a transparent picture) with the crop's `fill`, and scales it to **267 × 200**, 4:3 and 200px tall, the size the info pane shows. It saves that as a WEBP at quality 90 under `gear-photos/<hash>-<name>.webp`. Each hash is of the file itself, so a new picture or crop always gets a new link. The original must be in an `originals/` folder in the configured bucket, so pictures uploaded before the plugin, under `gear/originals/`, still crop. Removing a file, picking another picture or cutting another crop leaves the old ones in R2.

> **Frontend analogy:** like keeping a user's full-size avatar upload and storing the crop box from a cropper widget next to it, then rendering the small cropped thumbnail on the server once, so every page loads the small image.

## The page

The left lists every camera or lens (a tab for each) that the photos name, most photos first, with a picture mark on the ones that have one, then any file for one no photo names any more. The right edits the chosen one: a preview as the info pane will show it (the drawing until a picture is chosen), the picture to upload (its crop is cut, fitted inside the limit lines, as soon as it's uploaded), **Use the drawing** to clear it, and the description. **Save picture** (or **Save changes**) and **Remove picture** keep the file as a change waiting for Commit. The pipeline's own Gallery shows the pictures as the next Commit will have them, saved changes included.

### Sizing

Under them, **Sized cameras** (or **Sized lenses**, following the tab) lines up every picture of that kind at once, not one camera's. It's a frame the shape of the 267 × 200 crop with every picture drawn in it by its crop, faint, with **Others** setting how faint, and dashed lines across the middle. The list beside it chooses pictures (**All**, **None**, or one by one, with each picture's box): the selected ones are drawn on top, mostly opaque (85%, so the others still show through a little), and the buttons change all of them together. Clicking a picture's name makes it the one **editing** (outlined in the list, and selected too), drawn above everything else; dragging the frame moves only that picture, and the **Zoom** slider, with **−** and **+** at its ends, shows and scales only that picture, so selecting a picture and editing it are different things. **Fit to limits** fits each selected picture's subject inside the limit lines (a picture uploaded before subjects were found can't be fitted); **Whole picture** shows each whole, centered; **White fill** and **Transparent fill** set what fills the room around them; **Reset** puts their crops back as saved. A picture from before crops starts at its whole picture, so it shows as changed.

Every sized version is cut from the full-size original kept under `gear-photos/originals/` (or `gear/originals/` for older ones), never from an earlier sized version, so sizing again never loses detail. A picture saved before originals were kept isn't in the frame; a note under the list counts them, and uploading the picture again brings it in.

**Limits** draws a red line, above every picture, in from the top, bottom, left and right, each a percentage of the frame (0 for none), with the space past it shaded, to fit every picture inside. The limits are a preference kept in this browser's local storage (`pipeline-gear-crop-limits`), the same for every camera and lens, and aren't saved in the gear files.

The list marks each picture whose crop has changed, and **Save N sized pictures** cuts every changed crop, selected or not, into its sized version and saves its file, one after another, each a change waiting for Commit.
