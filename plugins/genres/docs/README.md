# Photographic Genres

`/genres`, under **Organize** in the sidebar as **Genres**, from the [Genres plugin](#the-genres-plugin), lists the kinds of photography a photo can be, such as Street, Landscape, Portrait or Architecture. It works the same way as the [Tags](../../../docs/albums-and-tags.md) page: **New genre** asks for a name and an optional description, makes the ID from the name, warns when an album, tag or genre already has that name or ID, and saves `<folder>/genres/<id>.json` (`POST /api/organize/genres`) as a [change waiting for Commit](../../../docs/pending-changes.md). **Commit** combines the genre files into `genres/ALLGENRES.json`. The list shows every genre on the Settings branch and in the open **Add photo data** pull request, by name, with how many photos in `ALLPHOTOS.json` list it, and each name links to its page (`/genres/<id>`) with its file, status and photos.

A genre file is `{ "id", "name", "description", "photos" }`, like a tag's plus the IDs of its photos (see [On a photo](#on-a-photo)), with `parent` and `order` once it's been placed (see below). Genres share one set of IDs and names with albums and tags, compared ignoring case, so a photo's `albums`, `tags` and `genres` never mean the same thing.

## Subgenres

A genre can be a subgenre of one broader genre, such as Traditional architecture under Architecture. Its file's `parent` is the broader genre's ID (missing or `null` at the top level), the same as a [parent tag](../../../docs/albums-and-tags.md#parent-tags). **New genre** has an optional **Parent genre**, a genre's page shows where it sits (**Under**) and has a **Parent genre** card that changes it (`PUT /api/organize/genres/<id>/parent`), and the Genres list shows each subgenre indented under its genre. The pipeline never lets a genre end up under itself.

A photo lists only the genres it was given, so a photo of `traditional-architecture` keeps `["traditional-architecture"]`. Everywhere that filters or counts by genre reads the tree instead: the portfolio's **Genres** filter for Architecture shows the Traditional architecture photos too and lists the subgenre under it, and the Graph's Genre counts a photo in each genre over its own. The **Photographic genres** combobox lists each subgenre after its genre with "Under Architecture" beneath it, and the Genre Suggestions prompt indents subgenres and asks for the subgenre alone when it fits.

> **Frontend analogy:** a category tree like a shop's "Shoes › Sneakers": the product only stores its most specific category, and filtering by the parent walks down the tree to include every category under it.

## Reorganize Genres

**Genres → Reorganize Genres** (`/genres/reorganize`) shows every genre as a tree to tidy at once. Each row has the genre's name to edit, an **Under** picker to move it under another genre (or back to **Top level**), how many photos list it, and buttons to move it up or down among the genres beside it, out of its parent, or under the genre just above it as a subgenre. A genre moves with its subgenres, and the **Under** picker leaves out the genre itself and the ones under it. Nothing is saved until **Save genres**; **Undo changes** goes back to what's saved, and the button stays off while a name is empty or two genres share one.

Saving sends every genre in its new order (`PUT /api/genres/tree`, `{ "genres": [{ "id", "name", "parent" }] }`), and the backend checks them all before it saves any: every genre listed once, names not empty, not shared, and not an album's or tag's, parents that are genres, and no loops. It then gives each genre file its `order` (1 first), and its `parent` and `name` where they changed, as [changes waiting for Commit](../../../docs/pending-changes.md), leaving the files that already had them alone. IDs never change here, so every photo keeps its genres; renaming only changes the name shown. The Genres page, every genre picker and the portfolio list the genres in this order, then by name for any without one.

> **Frontend analogy:** a controlled form over the whole list: the page edits a local copy of the tree and submits it once, like a drag-and-drop list that PUTs the full array instead of one PATCH per move.

## On a photo

A photo can have several genres. Each genre file lists the IDs of its photos in `photos`, in order of ID, such as `"photos": [3, 12, 40]`, and the photo's own JSON doesn't list its genres. Every save that gives a photo genres or takes them away (the Photo page, the Gallery, Genre Suggestions, deleting a photo) changes the genre files instead of the photo file, as [changes waiting for Commit](../../../docs/pending-changes.md). The pipeline still reads and saves a photo's genres under its `genres` key: the backend adds `genres` to every photo file it answers with (Photos in Flight, the Gallery, the LLM pages' picks and the plugins' `Data.Photos`) and takes it back out of the photo files it's given, saving the genre files in its place (`internal/github/members.go`), and the pipeline's combined lists and the portfolio give each photo in `ALLPHOTOS.json` its genres from `ALLGENRES.json` (`withListedGroups` in the pipeline, `withGroupMembers` in `shared/utils/group-members.ts`). A save that names no `genres` leaves the photo's genres as they are.

> **Frontend analogy:** a playlist that lists its songs rather than each song listing its playlists. The API still hands every song back with a `playlists` array, like a selector that joins the two slices, so components don't know where the list is kept.

Photo files saved before this kept their genres in their own `genres` list. `node scripts/migrations/groups-list-photos.mjs --kind genres` moves them into the genre files, takes the key out of every photo file and `ALLPHOTOS.json`, rebuilds `ALLGENRES.json` and formats what it changed; it can be run again, so after a merge that brings photo files back with `genres`, run it again rather than merging them by hand. Commit any changes waiting for Commit before running it.

The Photo page's **Albums, tags and genres** card has a **Photographic genres** combobox, for a new photo (saved with **Save**) and for one being edited (saved with **Save changes**). In that combobox, and in the Gallery's **Add albums, tags and genres**, typing a name that isn't a genre yet offers **Make “…” a new genre** at the end of the list: choosing it checks the name the same way **New genre** does, saves the genre file as a change waiting for Commit, and chooses it for the photo. When an album or tag already has that name or ID, it says so under the field instead. In the Gallery, **Select** → **Add albums, tags and genres** adds genres to every chosen photo (`POST /api/photos/groups` with `genres`), each tile lists its genres, and the **Genres** filter there and on Photos in Flight finds photos with or without any.

**Genres → Genre Suggestions** (`/genres/suggestions`) suggests genres for up to 50 photos without any at a time, with one LLM prompt, and makes the new genres it suggests once they're reviewed. With **Photos with genres** it looks again at photos that have genres, optionally only one genre's (such as Architecture), and its answer replaces their genres. In either mode the LLM can suggest new subgenres under a genre there is, such as Traditional architecture under Architecture, and move photos into them; the review shows each new genre's parent to change before anything is saved. Reorganize Genres links there. See [Update Data](genre-suggestions.md).

## On the portfolio

The Timeline, Map and Grid have **Genres** in their filters' **Groups** picker, after **Tags** (`?genre=street`), which shows the photos that list that genre. Like **Tags**, it's left out while `ALLGENRES.json` is empty. See [Portfolio Filters](../../../docs/portfolio-filters/groups.md).

> **Frontend analogy:** a genre is another normalized slice next to albums and tags: `ALLGENRES.json` is the lookup table that turns IDs into names, like a `byId` map in a Redux store, and it also holds which photos each genre has, which the portfolio turns into each photo's list of genres when it loads.

## The Genres plugin

The Genres pages are the Genres plugin (`plugins/genres/`), so **Settings → Plugins → Genres** can switch them off. It's on by default, since it was part of the pipeline before plugins.

- **`client-pipeline`** (`@servenup/genres-client-pipeline`): the **Genres** entry in the sidebar's **Organize** section (`components/GenresNavItem.tsx`, in the `sidebar.organize` slot) with its submenu, and the pages, as file routes in `src/routes/genres/`: `/genres` (the host's shared `GroupPage`), `/genres/<id>` (the host's `GroupDetailPage`), `/genres/reorganize` and `/genres/suggestions`.
- **`be-pipeline`**: registers the plugin, its data kind, the genre files (`genres/<id>.json`, combined into `ALLGENRES.json`), which list their photos (`ListsPhotos`, [plugin architecture](../../../docs/plugin-architecture.md)), and its routes: Genre Suggestions (`POST /api/genres/suggestions/pick`, `/preview` and `POST /api/genres/suggestions`, in `suggest.go`) and Reorganize Genres (`PUT /api/genres/tree`, in `tree.go`). They read and save through the host's `Data` and `PhotoGroups` services, the same ones the Tags plugin's tools use. Making a genre (`POST /api/organize/genres`) and setting its parent (`PUT /api/organize/genres/<id>/parent`) stay the host's shared album, tag and genre routes, as they do for tags.

The old addresses `/reorganize-genres`, `/genre-suggestions` and `/update-data/genre-suggestions` redirect to the plugin's pages.

> **Frontend analogy:** like moving a group of routes into a lazily loaded feature module: the URLs and the screens stay the same, but the module and its sidebar link are only loaded while its feature flag is on.

With the plugin off, the sidebar has no **Genres** entry, the plugin's pages say **Page not found**, and its routes answer 404. The genres themselves are untouched: genre files keep their photos, the Photo page's and the Gallery's **Photographic genres** fields still show and save them, and the portfolio's **Genres** filter still filters by them, and Commit still combines the genre files.
