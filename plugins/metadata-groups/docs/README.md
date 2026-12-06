# Metadata Groups

`/metadata-groups`, **Metadata Groups** in the sidebar's Configuration section, names groups of the photos' metadata values: cameras, lenses, focal lengths, apertures, exposures and ISO. A group can gather a range, such as **Wide angle** for focal lengths 10 to 24 mm, or every way EXIF spells one thing, such as the two names Canon's 18-135mm kit lens shows up under, and groups can sit inside other groups. The portfolio Grid's [filters](../../../docs/portfolio-filters/camera-filters.md#metadata-groups), the pipeline Gallery's copy of them, and the portfolio's [Numbers](../../stats/docs/README.md) list them. It's a plugin, on by default ([below](#the-plugin)). The [custom lenses](../../../docs/custom-lenses.md) it used to hold on its Lenses tab have their own page now, which **Gear** opens.

It was the first plugin whose data the shared filters read through its manifests ([Plugin architecture](../../../docs/plugin-architecture.md)), so it's the example to copy for that.

## The file

Each group is one file, `metadata-groups/<id>.json`, and **Commit** combines them into `metadata-groups/METADATAGROUPS.json` the way it combines places into `PLACES.json`. A camera or lens group lists its values; a focal length, aperture, exposure or ISO group is a range:

```json
{
  "id": "lens-zoom",
  "name": "Zoom",
  "description": "",
  "field": "lens",
  "parent": "lens-types",
  "order": 0,
  "values": ["EF-S18-135mm f/3.5-5.6 IS STM", "XF18-135mmF3.5-5.6R LM OIS WR"]
}
```

```json
{
  "id": "focal-length-wide-angle",
  "name": "Wide angle",
  "description": "",
  "field": "focalLength",
  "parent": "",
  "order": 0,
  "values": [],
  "range": { "min": 10, "max": 24 }
}
```

`field` is the photo JSON key the group is of: `camera`, `lens`, `focalLength`, `aperture`, `exposure` or `iso`.

- **`values`** are written exactly as the photo files have them, so matching a photo to a camera or lens group is a plain equality check. A value can be in more than one group.
- **`range`** covers every value from `min` to `max`, both ends included, so a photo taken later at 15 mm is in **Wide angle** without editing the group. Each value is read as a number: focal lengths in mm, apertures as f-numbers, ISO as is, and exposures in seconds (`"1/250"` is 0.004, `"2"` is 2). Text with a number in it reads as its first number (`"24 mm"` is 24). Either end can be left out for a range open on that side: `{ "min": 12800 }` is every ISO from 12800 up, and `{ "max": 0.004 }` every exposure of 1/250 s or faster. A range needs at least one end. Only those four fields can have a range, and `min` can't be above `max`.
- **`parent`** is the ID of the group of the same field this one is in, or `""`. Groups nest as deep as needed, such as **Brands** holding **Canon** and **Fujifilm** while **Types** holds **Zoom** and **Prime**. A group covers its own values or range and those of every group in it. A group can't be in itself or in a group that's in it, and a group with groups in it can't be removed until they're moved out or removed.

- **`order`** is where the group goes among the groups with the same parent (or among the top-level groups): lowest first, and groups with the same order by name. It's a whole number, 0 or more; files from before it was added have none, which reads as 0. A new group, or one moved into another parent, goes after the groups already there.

The ID is the field and the name as an ID (`lens-zoom`), made when the group is first saved and kept when it's renamed or moved. Two groups of the same field can't share a name, ignoring case.

> **Frontend analogy:** a group is like a saved filter preset, `{ key: "focalLength", gte: 10, lte: 24 }` or `{ key: "lens", in: [...] }`, kept as data so any view can apply it later; `parent` nests presets like folders.

## The page

A tab for each field shows how many groups it has. Each tab lists its groups on the left as a tree in their saved order, each group under the one it's in, with what it covers (a range such as **10–24 mm**, or how many values or groups it has) and how many photos have a value it or a group in it covers. The right side edits the chosen group, or a new one after **New group** (on a phone, the list comes first). **In** puts the group inside another of its field; it doesn't offer the group itself or a group in it. The arrows at the end of each row move it one place up or down among the groups in the same parent; that saves the new `order` of every group whose place changed, each as its own change waiting for Commit.

The photos are `ALLPHOTOS.json` at the photo data pull request's head with the changes waiting for Commit (the [combined data store](../../../docs/combined-data-store.md)).

**Focal lengths, apertures, exposures and ISO** get a **Range** slider with a handle for each end, sorted by number (exposures from fastest to slowest). It stops at each value the photos have, marked with a tick under the track, and also at the field's common values a stop or so apart, so a range can reach past what the photos have: focal lengths 8 to 800 mm, apertures f/1 to f/32, exposures 1/8000 s to 30 s, and ISO 50 to 102400. The boxes under it set either end by typing, to any value at all (`1/16000` for an exposure). **No lowest** and **No highest** leave that end open: its box and handle go away, the range runs off that end of the slider, and it shows as **ISO 12800 and up** or **up to 1/250 s**. Unticking one puts that end back at the slider's last stop that way. The values the photos have inside the range are listed under it with their photo counts. A new group starts as every value the photos have.

Each tab's list ends with the values the photos have that **no group** covers, as dashed chips with their photo counts (or a note that every one is in a group). A group with subgroups does the same for its own scope: its row says how many of its values are **not in subgroups**, and its editor lists them. Its scope is its own values or range, or, when it only holds groups, every value the photos have; a value counts as covered when any group under it, however deep, has it. So **Types** holding only **Zoom** shows the prime lenses as not in its subgroups.

> **Frontend analogy:** it's an exhaustiveness check, like TypeScript flagging the `switch` cases a union still has no `case` for.

**Cameras and lenses** get **Values**, a checkbox for every value the photos have, sorted by name, each with how many photos have it. In a group that's inside another, a value one of its sibling groups (the other groups in the same parent) already lists says **Also in …** under it, and can still be checked here; so **Canon** and **Fujifilm** under **Brands** flag a shared lens, but **Canon** and **Zoom**, in separate trees, don't. A top-level group shows no such notes. A value only a group lists, with 0 photos, stays in the list so it can be unchecked. **Add** puts in a value no photo has yet, typed as EXIF writes it.

**Save group** or **Save changes** (`PUT /api/metadata-groups/<id>` → `PUT /metadata-groups/{id}`) and **Remove group** (`DELETE /api/metadata-groups/<id>` → `DELETE /metadata-groups/{id}`) keep the file as a [change waiting for Commit](../../../docs/pending-changes.md), counted by the sync button as a metadata group. The page reads the groups from the combined data store's `METADATAGROUPS.json` with those changes made over it, so a saved group shows at once. Photos in Flight lists the group files with the others.

A save is refused with a 409 when another group of its field has its name, or its parent isn't another group of its field or is inside it, and a removal with a 409 while groups are in it. A bad parent answered 400 before the plugin.

## The plugin

Metadata Groups is a plugin (`plugins/metadata-groups`, [Plugin architecture](../../../docs/plugin-architecture.md)), on by default, switched in Settings → Plugins.

- **be-pipeline:** the group kind (key `metainfo`, kept so the API's answers don't change), its save and remove routes, and the checks above as the kind's `Clash` and `InUse`. Its `TakenNames` gives every group's name, so the [album](../../../docs/update-data/album-suggestions.md), [genre](../../genres/docs/genre-suggestions.md) and [bulk tag](../../tags/docs/bulk-tagging.md) answers don't make a new group with a metadata group's name.
- **client-pipeline:** the page (`src/routes/metadata-groups/`), its sidebar entry, and two manifest fields the host reads from every switched-on plugin: `metaGroups`, the groups the Gallery's Grid filters list (the host's `MetaGroupsSync` hands them to the shared filters), and `takenNames`, the names the tag and album prompts list as taken and a pasted tag skips (`useTakenNames`).
- **portfolio:** its manifest's `metaGroups`, read from `METADATAGROUPS.json` (or its `.local.json`), which the portfolio hands to the shared filters and Numbers at load.

The shared filters keep the groups they were given (`setMetaGroups` in `shared/utils/metadata-groups.ts`) rather than reading the plugin's file, so with the plugin off they list no groups, the portfolio's build leaves the file out, and the prompts no longer list the names. Its files stay in the photo data. A smart album filtering by a camera or lens group finds no photos while it's off. The folder was `metainfo/` (`METAINFO.json`) before the plugin.

> **Frontend analogy:** the shared filters are like a component reading a context with an empty default: the plugin is the provider, and without it the component still renders, just with nothing to list.
