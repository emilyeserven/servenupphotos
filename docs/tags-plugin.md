# Tags plugin

The Tags plugin (`plugins/tags/`) holds the pipeline's Tags pages, [Small Tags](small-tags.md) and the four tag tools, and the [portfolio's Tags page](portfolio-tags.md), so **Settings → Plugins → Tags** can switch them all off. It's on by default, since it was part of the pipeline before plugins.

## What's in it

- **`client-pipeline`** (`@servenup/tags-client-pipeline`): the **Tags** entry in the sidebar's **Organize** section (`components/TagsNavItem.tsx`, in the `sidebar.organize` slot), with its submenu of **Small Tags** and, under a **Tools** header, the tag tools. Its pages are file routes in `src/routes/tags/`:
  - `/tags`: every tag, with **Favorite tags**, **New tag** and **Tag names to fix** ([Albums and Tags](albums-and-tags.md)). It's the host's shared Albums, Tags and Genres page (`GroupPage`), which draws the plugin's own cards through its `extra` prop.
  - `/tags/<id>`: one tag's page, the host's `GroupDetailPage`.
  - `/tags/small-tags`: [Small Tags](small-tags.md).
  - `/tags/tools/<name>`: [Bulk tagging](update-data/bulk-tagging.md), [Tag library](update-data/tag-library.md), [Tag pruning](update-data/tag-pruning.md) and [Tag descriptions](update-data/tag-descriptions.md), listed in `utils/tag-tools.ts`.
- **`portfolio`** (`@servenup/tags-portfolio`): the portfolio's `/tags` page, listed in the site menu with the other plugins' pages.
- **`be-pipeline`**: only registers the plugin, for its switch. The tag files (`tags/`, `ALLTAGS.json`), each photo's `tags` field and the tag routes (`/api/organize/tags/…`, `/api/data/bulk-tags/…`, `/api/data/tag-library/…`, `/api/data/prune-tags/…`) are still the host's.

The old addresses still open the pages: `/small-tags`, `/tag-tools/<name>`, `/tag-data/<name>` and `/update-data/<name>` redirect to the plugin's.

> **Frontend analogy:** like moving a group of routes into a lazily loaded feature module: the URLs and the screens stay the same, but the module, its sidebar link and its code chunk are only loaded while its feature flag is on.

## With the plugin off

The sidebar has no **Tags** entry, the plugin's pages say **Page not found**, and the portfolio's build leaves out its Tags page and menu link. The tags themselves are untouched: photos keep their tags, the Photo page's and the Gallery's **Tags** fields still show and save them, and the portfolio's filters still filter by them, until the tag data moves into the plugin in a later change.

## Hermes

The [Hermes](hermes.md) plugin's **Send to Hermes** button still shows above the answer boxes of the tag tools and Small Tags while Hermes is on, through the same slot as before, so the two plugins don't import each other.
