# More Like This

The portfolio's [photo viewer](../../../docs/photo-viewer.md) has a **More like this** drawer down its left side. The **Related** button among the viewer's buttons at the top, left of the link button, opens it or closes it (or the **M** key); its tooltip says "Related (M)", and it's highlighted while the drawer is open. The drawer lists up to 6 related photos, one per line: each one's square thumbnail, with its title to the right and, for a photo picked by hand, the note written for it under the title. Clicking one shows that photo in the viewer with the drawer still open, so you can keep following related photos. The drawer slides in over the photo's left side, so the photo keeps the same size and padding whether it's open or not.

It was the first plugin whose data replaced photo file fields ([Plugin architecture](../../../docs/plugin-architecture.md)), so it's the example to copy for that.

Whether the drawer is open is remembered in the browser, between photos and visits, under `servenup-more-like-this`. Hiding the details (the eye button or **H**) hides the button and the drawer too. A photo with no related photos has no Related button.

A related photo may not be among the photos the page moves through (such as a Grid filtered to another city). Shown from the drawer, it has no **‹ ›** buttons or count, as there's nowhere among the page's photos for it to be; the drawer and **Esc** still work.

## The Related Photos plugin

All of it is the **Related Photos** plugin (`plugins/related-photos/`), on unless it's switched off in **Settings → Plugins**. Switched off, the portfolio's viewer has no Related button or drawer, the pipeline's sidebar has no Related Photos page and the Photo page has no More like this card; the related photos files stay as they are, for when it's switched back on.

- `be-pipeline`: the routes below and the `relatedphotos` data kind.
- `client-pipeline`: the Related Photos page (`src/routes/related-photos/`), linked through the `sidebar.organize` slot, and the Photo page's card, through `photo-page.sharing`.
- `portfolio`: `MoreLikeThis` and `RelatedButton` (`src/components/MoreLikeThis.tsx`), drawn through the photo viewer's `photo-viewer.drawer` and `photo-viewer.buttons` slots. The **M** key is the Related button's own, so it does nothing while the button isn't shown.

## Where the related photos are kept

Each photo's related photos are a file of the plugin's own, `related-photos/<photo ID>.json`, which Commit combines into `related-photos/RELATEDPHOTOS.json` (see [Photo data](../../../docs/data-model.md)). The photo files never name them, so a photo file holds only the photo's own data, whichever plugins are on:

```json
{ "id": 281, "picked": [297], "notes": { "297": "The same canal at night" }, "similar": [398, 301] }
```

A photo without a file has no related photos. Deleting a photo takes it out of every other photo's lists, and empties its own file's.

They used to be the photo files' `pickedSimilar`, `pickedSimilarNotes` and `similarPhotos`. The pull request that made Related Photos a plugin moved each photo's lists into its own file and took the three fields out of every photo file, `newPhotoJSON` and Update Data's **Missing fields**.

> **Frontend analogy:** it's normalizing a store. Instead of every photo object carrying a `related` array that only one feature reads, the feature keeps its own `byPhotoId` table, and its components look a photo up in it, the way a selector joins two slices.

## Which photos it shows

The portfolio doesn't work out which photos are alike: at build time it reads RELATEDPHOTOS.json (or the git-ignored RELATEDPHOTOS.local.json that `pnpm photos:local` writes, when it's there), keys it by photo ID, and shows the first 6 photos it can show for the photo open:

1. `picked`, the photos picked by hand on the pipeline's **Related Photos** page, in the order picked, each with its note from `notes` (by the picked photo's ID), if it has one.
2. `similar`, the photos **Find related photos** found, best first, leaving out any already picked. These have no notes.

That's `relatedTo` in the plugin's `src/utils/related-photos.ts`.

> **Frontend analogy:** this is precomputing at build time instead of at render time. Comparing every photo with every other is like a `useMemo` over hundreds of items on each open; saving the result in the data is like generating a static lookup table once, so the page only does `ids.map(byId)`.

## Related Photos page

The pipeline's **Related Photos** page (`/related-photos`, under Organize) has two cards.

**Find related photos** has the backend read every photo file as the next Commit will have them (the plugin reads them through `plugin.Data`'s `Photos`) and score each pair:

| What they share                 | Score                                    |
| ------------------------------- | ---------------------------------------- |
| Each tag                        | 3                                        |
| Each genre                      | 2                                        |
| Each album                      | 2                                        |
| The same city (or else country) | 2 (or 1)                                 |
| Taken on the same day           | 2                                        |
| The same colors                 | up to 6, by how much of both is the same |

The colors are the hue buckets and shades the portfolio's Color page uses; the overlap adds up, for each color, the smaller of the two photos' shares. A pair needs at least 3 to count, such as one shared tag. Each photo keeps its 6 best, with ties going to the photo taken closest in time, in its file's `similar`, keeping its picks. Only photos with an image are listed. Only files whose list changed are saved, all in one step (`plugin.Data`'s `SaveAll`), as changes waiting for Commit (see [Pending changes](../../../docs/pending-changes.md)); a photo with nothing found and no file gets none. Smart Albums aren't counted, as only the portfolio works them out. Run it again after adding or tagging photos.

**Pick related photos by hand** chooses a photo, then lists:

- its picks, up to 6 (as many as the drawer shows), which the drawer shows first, one per line: each one's thumbnail and title, a box for its note (up to 280 characters, shown to the right of the photo in the drawer), arrows to reorder them, **×** to take one out, and **Save picks**;
- the photos **Find related photos** found for it, each with **Pick**;
- every other photo, with a search, to pick any of them.

**Save picks** saves `picked` and `notes` in that one photo's file, keeping its `similar`, as a change waiting for Commit. Notes are trimmed, and empty ones are left out.

## On the Photo page

The Photo page (Edit Photo) has the same picker in its **More like this** card, in the Posts & related section: the picks, the photos found for it, and every other photo, with a note for each pick. It has its own **Save picks**, which saves them in the photo's related photos file on their own, not with the page's other changes, since they're no longer in the photo's JSON. Both pickers are `PickedEditor` in the plugin's `src/components/PickedEditor.tsx`.

| Endpoint | What it does |
| --- | --- |
| `POST /api/related-photos/find` | Finds every photo's related photos and saves them, answering how many were compared (`photoFiles`) and saved (`saved`) |
| `PUT /api/related-photos/{id}` | Saves the picks of the photo with that ID: `{ "ids": [12, 40], "notes": { "12": "…" } }` |

They're in the plugin's `be-pipeline/routes.go`, with the scoring in `find.go` and the checks on picks in `picks.go`.

> **Frontend analogy:** the backend's score is a weighted sum, like ranking search results by how many filter chips each one matches, with some chips worth more than others.
