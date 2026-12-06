# Instagram

The Instagram plugin (`plugins/instagram/`) is the pipeline's Instagram planning: the [Instagram calendar](instagram-calendar.md) with its Social Feed preview, Grid Anchors and Not Stored days (`/instagram`), [Planned Posts](planned-posts.md) (`/instagram/planned`), the Dashboard's **Next on Instagram** card and its **Instagram** row under Needs attention.

It was the first plugin another plugin requires (Post Directly to Instagram) ([Plugin architecture](../../../docs/plugin-architecture.md)), so it's the example to copy for that.

## A plugin

Instagram is a [plugin](../../../docs/plugin-architecture.md), on by default, so **Settings → Plugins** can switch it off. While it's off, its two pages are **Page not found**, **Instagram** leaves the end of the sidebar's **Publish** section, the Dashboard has no Instagram card or Needs attention row, its routes answer 404, and the Photo page's [Social media posts](../../../docs/publish/social-media-posts.md) card stops graying out the calendar's days. Its files stay: Commit keeps combining them, and deleting a photo still takes it off the calendar, so switching Instagram on again brings the calendar back as it was.

[Post Directly to Instagram](../../post-to-instagram/docs/README.md) requires it (`Requires: []string{"instagram"}`), since its Queue tab and its **Post on Instagram** card sit on the Instagram pages: while Instagram is off, Post Directly to Instagram is off too, whatever its own switch says, and Settings lists it under Instagram, with a note while Instagram is off.

> **Frontend analogy:** a plugin that requires another is like a React component that only renders inside its parent's context provider: take the provider away and the child goes with it, even though nothing unmounted it directly.

- `plugins/instagram/be-pipeline/`: registers the plugin with its two data kinds and its routes (`routes.go`): `PUT /api/instagram/photos` saves photos' calendar days, Grid Anchor and row names in one step, and `PUT` and `DELETE /api/instagram/not-stored/<day>` save and remove a Not Stored post, all as [changes waiting for Commit](../../../docs/pending-changes.md).
- `plugins/instagram/client-pipeline/`: the two pages (`src/routes/instagram/`), the sidebar link with Planned Posts under it (`InstagramNavItem`, in the `sidebar.publish` slot), the Dashboard card (`InstagramCard`, in `dashboard.cards`), and in its manifest (`src/index.ts`) the Needs attention row (`attentionRows`) and the days the calendar plans (`plannedPostDays`), which the Photo page's Social media posts card reads.
- **Fixtures:** `scripts/fixtures/instagram.mjs`.

The Instagram page's tabs and each photo on Planned Posts keep their slots (`instagram.tab-list`, `instagram.tab-panels` and `instagram-planned.photo`) for Post Directly to Instagram; `pnpm plugins:gen` lists the slots in plugins' pages as well as the host's.

## Its files

Each photo's place on the calendar is its own file, `instagram/<photo ID>.json`, combined into `instagram/INSTAGRAM.json` by Commit:

```json
{ "id": 1, "day": "2026-10-13", "gridAnchor": false, "gridGroupName": null }
```

`day` is the photo's day on the calendar (`YYYY-MM-DD`, or null), `gridAnchor` whether it's the [Grid Anchor](instagram-calendar.md#grid-anchors), and `gridGroupName` its row's name. A photo with none of them has no file: taking a photo off the calendar removes its file. Deleting a photo removes its file too. A Not Stored post is `instagram-notstored/<day>.json`, combined into `instagram-notstored/INSTAGRAMNOTSTORED.json`.

These used to be the photo fields `socialMediaPublishDate`, `socialGridAnchor` and `socialGridGroupName`, and the folder `notstored/`; they moved into the plugin's files, and every photo file lost the fields, in the pull request that made Instagram a plugin. A photo's `socialPosts` (its [Social media posts](../../../docs/publish/social-media-posts.md), on every platform) and `isSocialMediaEligible` stay in the photo file, since caption templates, photo books and the Gallery read them too.

> **Frontend analogy:** it's moving a feature's state out of a shared global store into its own slice keyed by ID, like normalizing `photo.instagramDay` into an `instagramDays[photoId]` table, so the feature can be removed without touching every photo record.
