# Albums plugin

The Albums plugin (`plugins/albums/`) holds the pipeline's Albums pages and [Album Suggestions](album-suggestions.md), and the [portfolio's Albums pages](portfolio-albums.md), so **Settings → Plugins → Albums** can switch them all off. It's on by default, since it was part of the pipeline before plugins.

## What's in it

- **`client-pipeline`** (`@servenup/albums-client-pipeline`): the **Albums** entry in the sidebar's **Organize** section (`components/AlbumsNavItem.tsx`, in the `sidebar.organize` slot), with **Album Suggestions** in its submenu. Its pages are file routes in `src/routes/albums/`:
  - `/albums`: every album as a tree, with **New album** ([Albums and Tags](../../../docs/albums-and-tags.md)). It's the host's shared Albums, Tags and Genres page (`GroupPage`).
  - `/albums/<id>`, `/albums/<id>/info` and `/albums/<id>/layout`: one album's page and its three tabs ([Album page tabs](../../../docs/albums-and-tags.md#album-page-tabs)), drawn inside the host's `GroupDetailPage`, with the tabs, the **Delete album** card and the page's context in `src/routes/albums/$id/-components/`. The Photos tab keeps the `album-page.photos` slot, where the [Smart Albums](../../smart-albums/docs/README.md) plugin adds its card.
  - `/albums/suggestions`: [Album Suggestions](album-suggestions.md). The old `/album-suggestions` and `/update-data/album-suggestions` addresses redirect there.
- **`portfolio`** (`@servenup/albums-portfolio`): the portfolio's `/albums` page and each album's `/albums/<id>` page ([Portfolio Albums](portfolio-albums.md)), with **Albums** listed in the site menu with the other plugins' pages. The Albums page still draws the sections other plugins add through their manifest's `albums` field, such as Trips' strips; that contract stays the host's (`utils/albums-extension.ts`).
- **`be-pipeline`**: registers the plugin, for its switch in Settings. The album files (`albums/<id>.json`, combined into `ALLALBUMS.json`) and the album routes (`/api/organize/albums/…`, `/api/data/album-suggestions…`) are still the host's.

The [Smart Albums](../../smart-albums/docs/README.md) plugin requires this one: a Smart Album is an album, with its card on the album's page, so it's off while Albums is.

> **Frontend analogy:** like moving a group of routes into a lazily loaded feature module: the URLs and the screens stay the same, but the module, its sidebar link and its code chunk are only there while its feature flag is on.

## With the plugin off

The sidebar has no **Albums** entry, the plugin's pages say **Page not found**, and the portfolio's build leaves out its Albums pages and their menu link; the portfolio's old `/spotlight` address goes to the homepage instead of Albums. A Trip's page (`/albums/trips/<id>`, from the [Trips plugin](../../trips/docs/README.md)) stays, without its link back to Albums.

The albums themselves are untouched: photos keep their albums, the Photo page's and the Gallery's **Albums** fields still show and save them, the portfolio's filters still filter by them, a [spotlight zone](../../../docs/publish/site-spotlight.md) that shows an album still does, and Commit still combines the album files. A link to an album's page from another page, such as an album's name in the Printing queue, opens **Page not found**.
