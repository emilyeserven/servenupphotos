# Photo page sections

The Photo page, editing a saved photo (`/exif?edit=<path>`, or `/exif?photo=<id>`), groups its cards into sections with a subnavigation, so each part is a click away instead of somewhere down a long page of cards. The subnavigation is a column on the left on a wide window and wrapping rows above the cards on a phone.

| Section | Cards |
| --- | --- |
| **Details** | Title and comment (with date taken, alt text and [photographer notes](photo-notes.md)), Re-edit, [Lower Tier](lower-tier.md), [Delete photo](delete-photo.md) |
| **Location** | Location: a map whose pin [can be dragged](../plugins/places/docs/a-photos-places.md#moving-the-pin) to a custom GPS position, then places, and custom city, state and country |
| **Albums & tags** | Albums, tags and genres |
| **Image** | Square Thumbnail, [Pixelate faces](../plugins/face-pixelation/docs/README.md), [Replace image](replace-image.md) |
| **Original** | [Unedited original](../plugins/raw-vs-edited/docs/README.md) (from the Raw vs Edited plugin): comparison, the edit's crop, its pixelation and upload |
| **Camera & lens** | Lens and overrides: the [custom lens](../plugins/lenses/docs/README.md) and the [camera overrides](../plugins/camera-overrides/docs/README.md) |
| **Posts & related** | Social media posts ([Publish](publish.md)), [More like this](../plugins/related-photos/docs/README.md) (from the Related Photos plugin) |
| **JSON** | JSON to Upload: the file as saving would write it |

- The section shown is kept in the URL as `?section=` (`location`, `groups`, `image`, `camera`, `sharing`, `json`, or a plugin's section such as `original`; Details without it), so a link or a reload opens the same one. A plugin's sections come after **Image**, from its manifest's `photoSections`, while it's switched on; a `?section=` naming none shows Details. Saving a new title, which renames the file, keeps it.
- A dot beside a section marks unsaved changes there: a field changed from the saved JSON (the GPS position, places, city, state and country count for **Location**, the other details for **Details**), or the Square Thumbnail's square moved (**Image**). **JSON** has one whenever there's anything to save. Pixelate faces saves on its own, so it doesn't mark **Image**.
- **Details** shows the photo's Small version at the right of Title and Date taken (above them on a phone), so the photo being described stays in view. It comes from the JSON's `images.small`, or else the Small version next to the image in R2, through the backend's offline copy.
- **Save changes** at the top right saves every section at once, wherever the change was made.
- Switching sections only hides the others, so anything typed or drawn but not saved, such as face boxes, is still there when you come back.

> **Frontend analogy:** the sections are tabs whose panels stay mounted with `hidden`, rather than routes that unmount, so component state survives a switch; only the tab's name goes into the URL's search params.

Adding a new photo (`/exif` with nothing chosen yet) keeps its two columns, since it's a sequence of steps.
