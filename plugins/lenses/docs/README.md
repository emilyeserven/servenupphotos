# Custom Lenses

Custom lenses are lenses the photos' EXIF doesn't name well, such as a manual lens adapted to the camera, whose EXIF only says `"21.0 mm"` or nothing at all. The Custom Lenses plugin (`plugins/lenses/`) adds the **Custom Lenses** page (`/lenses`), **Custom Lenses** in the sidebar's Configuration section, where they're added; they're picked for a photo on the Photo page, whose Lens card links there. A photo given one gets its name as its `lens`, and its focal length and aperture. They used to sit on the [Metadata Groups](../../metadata-groups/docs/README.md) plugin's Lenses tab, and then were part of the pipeline itself until they became this plugin.

## What's in it

- **`client-pipeline`** (`@servenup/lenses-client-pipeline`): the page, a file route in `src/routes/lenses/`; its sidebar entry (`components/CustomLensesNavItem.tsx`, in the `sidebar.configuration` slot); the Photo page's custom lens dropdown (`components/CustomLensPicker.tsx`, in the `photo-page.lens` slot, the first slot it added); and its [field rules](../../../docs/plugin-architecture.md#how-plugins-load) (`fieldRules` in its manifest, `utils/lens-rule.ts`), which give a photo its lens's fields on the Photo page and in photo book captions. The old `/custom-lenses` address redirects to the page.
- **`be-pipeline`**: registers the plugin, with the `aperture` icon on its Settings tile; its data kind, the lens files (`Kind`, key `lenses`); the save routes, `PUT` and `DELETE /api/lenses/<id>`; and its `FieldRules`, which Update Data's **Overrides and custom lenses** applies. Its ID is `lenses`, the folder its files were already kept in, so no file moved.

It's the first plugin whose field rules read the photo's own JSON rather than only its EXIF values: the host hands each rule the photo's fields too, so the rule can go by the photo's `customLens`. The Manual/unknown aperture box under the dropdown stays the host's, since it works without a custom lens; it's ticked and locked while a field rule, such as the chosen lens, sets the aperture as manual.

> **Frontend analogy:** like moving a route into a lazily loaded feature module behind a feature flag: the screen stays the same, but its sidebar link, its page and its dropdown only load while the flag is on.

## With the plugin off

The lens files stay where they are, the sidebar has no **Custom Lenses** entry, `/lenses` says **Page not found**, and the Photo page has no custom lens dropdown, only the Manual/unknown aperture box. Saved photos keep what their lens already wrote, even through Update Data's **Overrides and custom lenses** and the Photo page's **Apply overrides**, unless a camera override that's still on sets the same field: that override then wins, as it would for a photo with no custom lens. Their `lenses-photos` files stay, so switching the plugin back on picks up where it left off.

## The file

Each lens is one file, `lenses/<id>.json`, and **Commit** combines them into `lenses/LENSES.json` the way it combines camera overrides into `CAMERAOVERRIDES.json`. Saving or removing one (`PUT /api/lenses/<id>` → `PUT /lenses/{id}`, `DELETE /api/lenses/<id>` → `DELETE /lenses/{id}`) is a [change waiting for Commit](../../../docs/pending-changes.md), counted by the sync button as a custom lens file.

```json
{
  "id": "7artisans-12mm-f2-8",
  "name": "7Artisans 12mm F2.8",
  "description": "Manual focus, adapted to the X-T5.",
  "focalLength": 12,
  "aperture": null,
  "manualAperture": true
}
```

- **`name`** is what the photos get as their `lens`. Two lenses can't share a name, ignoring case. The ID is made from it when the lens is first saved, and kept after that.
- **`focalLength`** (mm) and **`aperture`** (f-number) are numbers above 0, or `null` to leave the photo's own.
- **`manualAperture`** is for a lens whose aperture is set by hand on the lens, so the camera never knows it: its photos get `"aperture": null` and `"manualAperture": true`. A lens with it has no `aperture`.

## The photo

A photo's lens is its `customLens`, the lens's ID, or `null` for none, kept in the plugin's own file for the photo rather than in the photo's JSON ([Where a photo's lens is kept](#where-a-photos-lens-is-kept)). The lens's fields are made over the photo's EXIF values right after the [camera overrides](../../camera-overrides/docs/README.md) (field rules run in plugin ID order, and `camera-overrides` comes before `lenses`), so they win over a rule that sets the same field, and the EXIF values they replace are kept in `exifOriginals` the same way. That's why Update Data's **Overrides and custom lenses** keeps a photo's lens: it applies the camera overrides and then the photo's custom lens. Custom lenses don't need the Camera Overrides plugin: they work the same with it off. After a lens is changed, the same button brings its photos up to date; after it's removed, its photos go back to their EXIF lens (their `customLens` stays, naming a lens that's gone, and the Photo page shows it as removed).

> **Frontend analogy:** `customLens` is a foreign key, like a `categoryId` on a product. The photo stores the ID, and the lens's fields are joined in when the photo's JSON is worked out, so changing the lens once changes every photo that points at it.

### Where a photo's lens is kept

Each photo given a lens has one file, `lenses-photos/<photo id>.json`, which **Commit** combines into `lenses-photos/LENSESPHOTOS.json`; a photo with no lens has none:

```json
{ "id": 132, "customLens": "ttartisan-tilt-50mm-f-1-4" }
```

It's a photo key of one value (`PhotosKind`, made with `plugin.PhotoValueKind`): the backend adds `customLens` to every photo it answers with, `null` without a file, so the Photo page reads and saves it on the photo as before, and saving takes it back out of the photo's JSON and writes (or, for `null`, removes) its file. A new photo's lens is sent as `photoKeys.customLens` beside the sanitized EXIF. The pipeline's combined lists join it back from `LENSESPHOTOS.json`, and Update Data hands it to the field rules. Deleting a photo removes its file. The portfolio doesn't read it: the lens's fields are already in the photo's JSON. Photos had a `customLens` field until the plugin moved it out (`scripts/migrations/lenses-photos.mjs`).

> **Frontend analogy:** a field split out of a record into a table of its own keyed by the record's ID, with a selector that joins it back, so components still read `photo.customLens`.

The Photo page picks the lens (or **As the EXIF and camera overrides say**) and lists what it writes: on a **Lens** card for a new photo, and in a collapsible **Lens** section of the **Lens and overrides** card for a saved one. The section starts open when the photo has a custom lens or a manual aperture. For a saved photo, picking another lens also applies the camera overrides, as Update Data would, and **Save changes** writes both.

## Manual or unknown aperture

`manualAperture: true` with `"aperture": null` means the photo's aperture was set on the lens or isn't known. It comes from a custom lens, from a camera override rule (**Manual/unknown aperture** is one of the fields a rule can set), or from the **Manual/unknown aperture** box under **Lens** on the Photo page, which writes it straight into the photo's JSON. Files from before it have no `manualAperture`, which reads as `false`; Update Data's **Missing fields** adds it.

The portfolio shows **Manual/unknown aperture** where it would show `f/2.8`: in the lightbox, the technical info line and the Table's Aperture column. Since the aperture itself is `null`, the Aperture range filter and aperture metadata groups leave those photos out, as they do photos whose EXIF has no aperture.
