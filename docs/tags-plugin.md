# Tags plugin

The Tags plugin (`plugins/tags/`) holds the pipeline's Tags pages, [Small Tags](small-tags.md) and the four tag tools, and the [portfolio's Tags page](portfolio-tags.md), so **Settings → Plugins → Tags** can switch them all off. It's on by default, since it was part of the pipeline before plugins.

## What's in it

- **`client-pipeline`** (`@servenup/tags-client-pipeline`): the **Tags** entry in the sidebar's **Organize** section (`components/TagsNavItem.tsx`, in the `sidebar.organize` slot), with its submenu of **Small Tags** and, under a **Tools** header, the tag tools. Its pages are file routes in `src/routes/tags/`:
  - `/tags`: every tag, with **Favorite tags**, **New tag** and **Tag names to fix** ([Albums and Tags](albums-and-tags.md)). It's the host's shared Albums, Tags and Genres page (`GroupPage`), which draws the plugin's own cards through its `extra` prop.
  - `/tags/<id>`: one tag's page, the host's `GroupDetailPage`.
  - `/tags/small-tags`: [Small Tags](small-tags.md).
  - `/tags/tools/<name>`: [Bulk tagging](update-data/bulk-tagging.md), [Tag library](update-data/tag-library.md), [Tag pruning](update-data/tag-pruning.md) and [Tag descriptions](update-data/tag-descriptions.md), listed in `utils/tag-tools.ts`.
- **`portfolio`** (`@servenup/tags-portfolio`): the portfolio's `/tags` page, listed in the site menu with the other plugins' pages.
- **`be-pipeline`**: registers the plugin and its data kind, the tag files (`tags/<id>.json`, combined into `ALLTAGS.json`), which list their photos (`ListsPhotos`, [plugin architecture](plugin-architecture.md)). It also has the tag tools' routes, all under `/api/tags/`: [Bulk tagging](update-data/bulk-tagging.md) (`bulk/untagged`, `bulk/pick`, `bulk/preview`, `bulk`), [Tag pruning](update-data/tag-pruning.md) (`prune/preview`, `prune`), the [Tag library](update-data/tag-library.md) (`library/export`, `library/preview`, `library`) and the tag names, descriptions and favorites (`PUT names`, `descriptions`, `favorites`). They read and save through the host's `PhotoGroups` service ([plugin architecture](plugin-architecture.md)), which picks photos without tags and saves new, changed and deleted tag files, their photos and photo notes in one save of changes waiting for Commit. A tag's own page routes (new tag, parent, delete: `/api/organize/tags/…`) are still the host's, shared with albums and genres.

The old addresses still open the pages: `/small-tags`, `/tag-tools/<name>`, `/tag-data/<name>` and `/update-data/<name>` redirect to the plugin's.

> **Frontend analogy:** like moving a group of routes into a lazily loaded feature module: the URLs and the screens stay the same, but the module, its sidebar link and its code chunk are only loaded while its feature flag is on.

## Where tags are kept

A photo's tags aren't in its JSON: each tag file lists its photos by ID in `photos`, such as `"photos": [13, 47, 57]`, the way each genre file does ([On a photo](photographic-genres.md#on-a-photo)). The backend gives each photo file it answers with a `tags` key from the tag files, and when a page saves a photo's tags (the Photo page, the Gallery's **Add albums, tags and genres**, Bulk tagging, the Tag library, Tag pruning, Small Tags), it saves the tag files that change instead of the photo's. The pipeline's combined lists and the portfolio give each photo its `tags` from `ALLTAGS.json` (`withListedGroups`, `withGroupMembers`), so pages and filters read a photo's tags as before. A photo's tags are listed in the order of the tag files, by ID, rather than the order they were added in.

The photo files were rewritten once by `node scripts/migrations/groups-list-photos.mjs --kind tags`, which can be run again: after a merge that brings back photo files with `tags`, take the other side's files and run it.

> **Frontend analogy:** it's a normalized store where the join lives on the tag: like a playlist listing its songs rather than each song listing its playlists, with a selector that hands every photo its tags so components don't notice.

## With the plugin off

The sidebar has no **Tags** entry, the plugin's pages say **Page not found**, and the portfolio's build leaves out its Tags page and menu link. The tags themselves are untouched: the tag files keep their photos, the Photo page's and the Gallery's **Tags** fields still show and save them, the portfolio's filters still filter by them, and Commit still combines the tag files. The tag tools' routes answer 404, so the favorite stars and Tag names to fix, which only the plugin's pages show, can't save, and nothing else calls them.

## Hermes

The [Hermes](hermes.md) plugin's **Send to Hermes** button still shows above the answer boxes of the tag tools and Small Tags while Hermes is on, through the same slot as before, so the two plugins don't import each other.
