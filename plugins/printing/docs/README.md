# Printing

The Printing plugin (`plugins/printing`) adds the pipeline's **Printing** section at the bottom of the sidebar, which checks how clear a photo will be printed at a size (**Print Quality**, `/printing`) and lists the photos waiting to be printed (**Print Queue**, `/printing/queue`). It's on unless it's switched off in Settings' Plugins card, which takes the section away and turns its pages away with Page not found. The old `/print-queue` address opens the Print Queue (`movedPages` in the pipeline part's `package.json`).

It was the first plugin with pages of its own ([Plugin architecture](../../../docs/plugin-architecture.md)), so it's the example to copy for that.

Its pages are in `plugins/printing/client-pipeline/src/routes/printing/`, with the parts both pages use in `-components/` and the math in `-utils/print-quality.ts`, and the Print Queue's own parts under `queue/`. The sidebar section is `src/components/PrintingNav.tsx`, added through the `sidebar.nav-end` slot, and the choices kept in this browser are `src/stores/printing.ts`. Its `be-pipeline` part registers it, so it has a switch, and keeps its print sizes ([Print sizes in Settings](#print-sizes-in-settings)); its pages read the photo data the pipeline already serves ([Plugin architecture](../../../docs/plugin-architecture.md#plugin-pages)).

## Print size

Both pages share one size picker at the top: one of the print sizes set on Printing's Settings page or **Custom** once the width or height is typed, the unit (**in** or **cm**), and how the photo meets the paper:

- **Crop to fill**: the photo covers the whole paper, and whatever sticks out past it is cropped away. The side that runs out first sets the scale.
- **Fit whole photo**: the whole photo is on the paper, with blank borders where their shapes differ. The side that reaches the paper's edge first sets the scale.

Which way the paper is turned doesn't matter: it's turned to match the photo, so a landscape photo prints on landscape paper. The size and fit are kept in this browser's `localStorage` under `pipeline-print-choice`, so they stay set after a reload and on the other page.

### Print sizes in Settings

The picker's list is edited on **Settings › Printing** (`/settings/printing`, `src/components/PrintingSettings.tsx`): rename, resize or remove a size, **Add a size**, then **Save**. **Reset to the standard sizes** asks first, then puts back the standard list (4 × 6 in up to 24 × 36 in, Letter, and A5 to A2 in centimeters, `PRESET_SIZES` in `src/utils/print-quality.ts`). Each size needs a name of its own and a width and height above 0. The list is saved on the backend, so every browser sees it: `GET /api/printing/presets` answers `{ "presets": [...] }`, or `null` while the standard list is in use, and `PUT /api/printing/presets` saves a list (an empty one goes back to the standard list), kept under `pluginSettings.printing` in the settings file (`plugins/printing/be-pipeline/presets.go`). A size picked before it was removed stays picked, as Custom.

## Print Quality

Pick a photo from the grid (search by title or file name), and its card shows:

- its **pixels per inch** on the paper, from its original's `width` and `height` in its photo JSON, with a rating: **Excellent** at 300 and up, **Good** from 200, **Fair** from 150, and **Poor** below that;
- the paper drawn to its shape with the photo on it, cropped or with its borders, so the crop can be seen;
- the original's size in pixels, the paper's size, how much of the photo is cropped away (or of the paper left blank), and the largest print it makes at 300 and at 200 pixels per inch;
- **Original JPEG**, which downloads the photo's original from R2 to send to the printer (see [Print Queue](#print-queue)).

Every tile in the grid shows its own rating at the chosen size too, so changing the size shows at a glance which photos still print well. The photo picked is in the address (`/printing?photo=DSCF4800.jpg`), so a tile on Print Queue links straight to its check. A photo whose JSON has no `width` and `height` says so; Update Data's **Missing fields** fills them in.

> **Frontend analogy:** pixels per inch is like `devicePixelRatio` in reverse. A 300 ppi print packs 300 of the photo's pixels into each inch of paper, as a "3x" screen packs three device pixels into each CSS pixel; fewer, and each pixel is blown up big enough to see.

The ratings follow the usual printing guidance: 300 ppi is the standard for photo prints seen up close, around 200 still looks sharp at arm's length, and big prints seen from across a room get away with 150. The Photo Book's dpi marks use the same 300 ([The book](../../books/docs/the-book.md)).

## Print Queue

One album is the print queue: pick it under **Print queue album**, and every photo in it, or in an album inside it, is listed in the album's order, each with its rating at the chosen size, a link to its check, and an **Original JPEG** button that downloads its original from R2, named after the photo (`DSCF4800.jpg`). The download goes through the pipeline's `GET /api/photos/original?key=…&name=…`, the same route the Instagram Planned page uses (the pipeline's `utils/original-download.ts`), since a browser won't save a file straight from R2's address. A photo whose JSON has no R2 key says so instead.

The **heart** on a photo's corner marks it as one to actually print, out of everything queued; pressing it again takes the mark off. The card says how many of the queue's photos are hearted, and **All** / **Hearted** above the photos shows only the hearted ones. Hearts are kept in this browser under `pipeline-print-picks`, by the photo's file name, so a photo keeps its heart if it leaves the queue album and comes back.

**Minimum PPI**, under the size, grays out every queued photo that prints below it at the size picked, but leaves it in the list (its rating, check link and download still work), so it's clear which ones need a smaller size. It's empty (no minimum) to start, and kept in this browser under `pipeline-print-min-ppi`. A photo whose size isn't known is never grayed out. Queue a photo by adding it to that album, from the Gallery or the album's page, and take it out the same way once it's printed. The album picked is kept in this browser's `localStorage` under `pipeline-print-queue-album`; it isn't committed anywhere, since it only matters to this pipeline.
