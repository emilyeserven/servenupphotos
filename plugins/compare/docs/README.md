# Compare groups

A **compare group** holds photos weighed head-to-head to decide which one gets posted, such as three frames of the same lantern street. Any photo from the [Gallery](../../../docs/gallery.md) or [Photos in Flight](../../../docs/photos-in-flight.md) can go in one, drafts and [Undecided](../../../docs/photos-in-flight.md#undecided) photos included. Groups are only in the pipeline: the portfolio never reads or shows them.

It was the first plugin whose data keeps photos off the portfolio and that hooks into photo saves (`PhotoSaved`) ([Plugin architecture](../../../docs/plugin-architecture.md)), so it's the example to copy for that.

Compare is a plugin (`plugins/compare/`), on by default and switched in **Settings → All plugins** ([plugin architecture](../../../docs/plugin-architecture.md)). Its backend part (`be-pipeline/`) has the routes under `/api/compare/` and the compare mark data kind; its pipeline part (`client-pipeline/`) has the Compare and Autogroup pages, the sidebar entry, the Dashboard's **Open Compare sets** card, and what it puts in the host's slots: the Compare button, the **Unselected** mark, **Move to Unselected Photos** for drafts without images, and the near duplicates note after a save. Switched off, all of that is gone and the pages are Not found, but its files stay as they are and [unselected photos stay off the portfolio](#off-the-portfolio).

## Putting a photo in a group

**Compare** (a scale icon) is on each Gallery tile (an icon in its [button group](../../../docs/gallery.md), named on hover), on each photo in flight beside **Undecided**, and on each draft tile under **Drafts on `<branch>`**. It opens a dialog to choose a group, or to type a name and **Start a group named “…”**. A photo is in at most one group, so choosing another moves it. Once a photo is in a group, its button shows the group's name, and the dialog adds **Compare “…”**, to open the group, and **Take out of the group**.

## Near duplicates

A photo that looks nearly the same as one already saved, such as another frame of the same burst, a re-export or a small crop, isn't turned away: saving it (on the Photo page or in [Bulk Upload](../../../docs/bulk-upload.md)) puts it in a compare group with the photos it looks like, so they can be weighed here. The group is the one those photos are in already, or else a new one called **Near duplicates of** the first one's title or file name. Photos in another group stay in it, and [unselected](#unselected-photos) photos are left out, since their images may be gone. The Photo page and Bulk Upload say which group it went in, linked to it. The plugin does this in its `PhotoSaved` hook, which the backend runs after every photo save, and answers under the save's `plugins.compare`. The same photo saved twice (the same file name, GPS position and creation date) is still stopped by the already-saved check, since there's nothing to weigh.

**Find near duplicates**, above the groups on the Compare page, has the backend do the same for every saved photo: each photo without a perceptual hash gets one (the host's `POST /api/data/perceptual-hashes`, since the hash is a photo field), then (the plugin's `POST /api/compare/near-duplicates`) each set of photos that look nearly the same, directly or by way of each other, goes in a group the same way. It says how many photos it put in how many groups, and how many it couldn't check because their Small version couldn't be read. Everything it changes, the hashes included, waits for **Commit** like any other save.

The look is the photo file's `perceptualHash`, a difference hash (dHash) made in `internal/phash`: the photo's Small version (500 pixels on the longest edge, from the [offline copy](../../../docs/offline-mode.md) when it's there, else from R2) shrunk to 9 × 8 grey pixels, with one bit for each pair of pixels side by side, set when the left one is brighter. Two photos are near duplicates when their 64 bits differ in at most 10 (`plugin.NearDuplicateBits`, measured by `plugin.PerceptualDistance`); unrelated photos differ in about 32. Making one takes well under a millisecond, and comparing a photo with a few thousand others is a loop over 64-bit numbers, so it needs no model or service. It doesn't find the same scene from another angle, which only an image model could. Hashing is in `apps/be-pipeline/internal/github/perceptualhash.go`; grouping is in `plugins/compare/be-pipeline/near.go`.

> **ELI5:** it's squinting at two photos until each is a blurry blob of light and dark. If the blobs match, they're probably the same shot.

> **Frontend analogy:** like a content hash for cache busting, except that a small change to the image only flips a few bits rather than all of them, so "how many bits differ" works like a similarity score: `popcount(a ^ b) <= 10`.

## The Compare page

`/compare` (**Compare** in the sidebar, under **Pipeline**) lists every group as a card with its photo count, its winners when any are picked, and its first four Square Thumbnails (from the [offline copy](../../../docs/offline-mode.md)), the winners' outlined. A card opens the group at `/compare?group=<name>`. Under the groups is [Unselected Photos](#unselected-photos).

There, the group's photos sit side by side, two or three across, each at its Medium size fitted into the same box so they line up (the offline copy's Small version when it can't be loaded), opening full size when clicked. Under each are its title or file name, whether it's in the Gallery or in flight, the **Draft** mark, and when, with what and how it was taken: the date (the custom one, or else the EXIF one), camera, lens (the custom lens, or else the EXIF one), settings and size in pixels.

Clicking a photo opens it full size, saying which it is of the group (such as **3 of 4**). There, **←** and **→** (or the arrows at the image's sides) move to the previous or next photo, going round from the last to the first, so the group can be flicked through at full size. **W** picks or unpicks the photo shown as a winner and **L** marks it Lower Tier or takes the mark off, the same as the **Pick as winner** and **Lower Tier** buttons under it. **Esc** closes it and puts focus back on the photo last shown. Keys held with Ctrl, Alt or ⌘ are left to the browser. The keys are in the plugin's `routes/compare/-utils/compare-keys.ts`.

Each photo has:

- **Pick as winner**, which makes it one of the group's winners, outlined in amber. A group can have several, such as two frames that both get posted; clicking **Winner** again unpicks it.
- **Lower Tier**, which marks it a [Lower Tier](../../../docs/lower-tier.md) photo (or takes the mark off), for a frame that won't be posted but is still worth putting in an album or a trip line. It stays in the group, and is marked **Lower Tier** under its name.
- **Edit**, which opens it on the Photo page, as the Gallery or Photos in Flight would, to give a winner a title.
- **Take out**, which leaves it as it was before it joined.

**Finish comparing**, after asking, takes every photo out of the group and goes back to the list. With winners picked, it asks what happens to the photos that didn't win:

- **Move to Unselected Photos** (the default), with an optional reason for all of them, and what's left of them in R2:
  - **Keep only their Small versions and thumbnails** (the default): deletes the original and the XLarge, Large and Medium versions, keeping Small, XSmall, Preview, the Square Thumbnail and the Thumbnail Preview.
  - **Delete them from R2**: deletes the original, every version and both thumbnails.
  - **Keep them in R2**: deletes nothing.
- **Leave them as they are**, optionally setting the untitled ones aside as Undecided (checked by default). Photos with a title stay on the portfolio or in flight.

Deleting happens at once, through Explore Bucket's delete (`DELETE /api/photos/bucket`), one photo at a time, so it needs the internet. When any of a photo's files can't be deleted, the dialog lists which and why, and **Finish anyway** moves it to Unselected Photos as still in R2, from where it can be deleted again, while **Try again** deletes those photos' files once more. Once deleting starts, the dialog can't be closed without finishing, since the losers already deleted have to be marked as unselected or they'd be left as drafts without images. Each version's key is worked out from the original's (its JSON's `images.key`, else `images.full`, else the image found in R2) as `<original without its extension>-<version>.webp`, the way uploads name them.

> **ELI5:** it's a photo contest with a sign-up sheet. Each contest has its own clipboard listing who's in it, the judge puts ribbons on the best ones, and when the contest ends the clipboard keeps a note on each one without a ribbon saying why, and their big prints can be thrown away to save space.

## Autogroup

**Autogroup** (`/compare/autogroup`, under **Compare** in the sidebar) has an LLM find photos that are generally too similar to all be posted, not only near duplicates, and puts them in compare groups. It can also tidy the groups there are: add photos to them, combine them, or remove them. It doesn't call an LLM itself: it copies a prompt to paste into a chat with one, the way [Genre Suggestions](../../genres/docs/README.md) does, and reads the JSON answer pasted back.

- **All photos** or **Draft photos** chooses which photos in no group the prompt asks about. Draft photos are the untitled ones and the ones set aside as Undecided (`isDraft`). Either way, [unselected](#unselected-photos) photos (their images may be gone) and photos without an image are left out. Every chosen photo goes in one prompt, with no limit, oldest first by the custom date or else the EXIF one.
- **Let it change the groups there are** (on by default) also sends every compare group with its photos, each winner marked, so the LLM can add photos to one, combine some, or remove one. Turned off, the prompt asks only for new groups.

**Copy the Autogroup prompt** copies, for each photo, its JSON file's name (such as `20161216_092741`), a link to its Small version (500 pixels on the longest edge, else Medium, else the original, like the tag prompt), when it was taken and its title. The button next to it shows the whole prompt in a modal, which also opens when the browser won't copy, as on a plain HTTP address. The prompt asks for groups of any size, 2 photos or more, that are too similar for someone scrolling the portfolio not to feel they'd seen it already: near-identical frames, but also the same subject or view shot another time or from another angle, or the same composition or idea, even on different days. Photos that only share a theme, a color or a place aren't grouped. Each photo goes in at most one group. The answer is:

```json
{
  "groups": [
    { "name": "Lantern Street at Dusk", "photos": ["20161216_092741", "20161216_092745"] }
  ],
  "merge": [{ "groups": ["Harbor Boats", "Boats at the Pier"], "name": "Harbor Boats" }],
  "remove": [{ "group": "Red Doors", "reason": "The two doors are on different streets." }]
}
```

A `groups` entry with the name of a group there is adds its photos to that group.

**Make contact sheets**, above the copy button, puts the prompt's photos (the ones in no group, then each group's) on numbered sheets of 30 in R2 first, so the prompt links a few sheets for the LLM to look through and keeps each photo's own link for a closer look ([Contact sheets](../../../docs/contact-sheets.md)).

**Review the changes** reads the pasted answer (a code fence or a sentence around the JSON is fine) in the browser and lists each change with a box to leave it out:

- **Remove “…”**, with the LLM's reason: its photos leave the group, as **Take out** would, winners unpicked.
- **Combine into “…”**: every photo of the groups goes in the one named (one of theirs or a new one; the first group's when it gives none), keeping its winners.
- A new group, or photos to **add to the group there is**, with any photo it moves out of another group.

A photo or group the answer names that isn't in the prompt is still found among every photo (leaving out unselected ones) and every compare group, so an answer written for another prompt still applies; names that aren't any photo's or group's are listed and skipped, a photo named twice stays in its first group, a group left with fewer than 2 photos, counting the ones in it already, is dropped, a group is combined at most once, and a group being combined isn't also removed. **Make … changes to compare groups** makes the removals, then the combinations, then the new groups and additions, so a photo the answer moves out of a removed group still ends up where it said. They're the same [compare marks](#where-its-kept) the Compare dialog saves, waiting for **Commit**. The rules are in the plugin's `routes/compare/autogroup/-utils/autogroup-prompt.ts` (the prompt) and `autogroup-answer.ts` (reading the answer); picking and naming the photos is the host's `utils/compare-autogroup.ts`, which Quality Check and Re-Edit use too.

> **Frontend analogy:** it's a form whose "server" is a chat window. The page serializes the photos into a prompt, the LLM is the API, and pasting its JSON back is the response, which the page validates like any untrusted `fetch` body before it touches state.

## Unselected Photos

The Compare page's **Unselected Photos** (`/compare#unselected`) lists, newest first, the photos that didn't win when their group was finished. Each shows its Small version from the [offline copy](../../../docs/offline-mode.md) (or its Square Thumbnail), the group it lost in, the day, what's left of it in R2, and:

- **Why it wasn't chosen**, a box saved when it loses focus.
- **Chosen instead**: the winners' Square Thumbnails, outlined in amber, each opening that photo on the Photo page, and a box to add any photo as a winner or take one out.
- **Keep only Small versions in R2** while it's all there, or **Delete the rest from R2** while its Small versions are, each asking **Delete for good?** first.
- **Move back**, which takes it out of Unselected Photos. Its images stay as they are, so one deleted from R2 stays without them.

An unselected photo is marked **Unselected** in the Gallery and Photos in Flight (linked here), is left out of Photos in Flight's **Drafts on `<branch>`**, and **Next untitled photo** skips it.

### Off the portfolio

Its images may be gone from R2, so **Commit always leaves an unselected photo out of `ALLPHOTOS.json`**, the way it leaves out a [draft](../../../docs/drafts.md), even with **Keep untitled photos as drafts** turned off, and takes out its entry if it had one, so a Gallery photo that lost leaves the portfolio when the pull request merges. Its own JSON file stays. This holds with the plugin switched off too, since the compare mark kind's `HidesPhoto` (`plugin.DataKind`) is read by Commit whichever plugins are on (`hiddenPhotos` in `apps/be-pipeline/internal/github/drafts.go`). In the pipeline, the plugin's manifest gives the host the unselected IDs (`hiddenPhotos`, read by `hooks/use-hidden-photos.ts`), so Photos in Flight's drafts, **Next untitled photo** and the prompts leave them out while it's on. The **Combine photo data** workflow's `jq` filter and `pnpm photos:local` read the same marks from `compare/`.

> **Frontend analogy:** it's a soft delete: the row stays with a `deletedAt`-style field, and the public query filters it out, while the admin screen still lists it with a way to restore it.

## Where it's kept

Each compare group is its own file, `compare/<group ID>.json`, which Commit combines into `compare/COMPARE.json` like every other kind ([data model](../../../docs/data-model.md)): `{ id, name, photos, winners, unselected }`. The group's `id` is its own, made from its name when it starts (`Lantern Street` is `lantern-street`, with `-2` added when that's taken), and stays when it's renamed. `photos` are the IDs of the photos being compared in it, `winners` the ones picked to post, and `unselected` the photos that lost in it, each `{ id, reason, winners, date, images }`, where `winners` are the IDs of the photos chosen over it, `date` is the day as `YYYY-MM-DD`, and `images` is what's left in R2 (`kept`, `small` or `deleted`). Photos are named only by ID, so a photo's own JSON file never names its group. A photo is in at most one group's `photos`. Finishing a group empties its `photos` and `winners` and adds the losers to its `unselected`, so the file stays as a record of who lost and why. A group left with no photos at all, such as when its last unselected photo is moved back, is removed. Photos moved to Unselected Photos without their images, which lost in no group, are in the `moved-without-images` group's file.

Every change saves at once through `PUT /api/compare/groups` (`{ groups, removed }`: the group files to save whole, and the IDs of the ones to remove) as one change waiting for **Commit**, like a tag or an album, so a photo moving between groups changes both files together. It needs the backend, so it isn't kept offline or in the in-flight backup. The backend refuses a group with a bad ID or name, a photo listed twice, a winner that isn't one of its photos, a bad date or images value, or a photo in two groups' `photos` in the same save, with a 400. The page works out which files change with `applyMarks` (`utils/group-files.ts`), which takes each photo out of every group and puts it where its new marks say. Deleting a photo takes it out of every group's lists and every loser's winners, and removes a group it leaves empty.

The page reads the same photos as the Gallery (`GET /api/photos/published`) and Photos in Flight (`GET /api/photos/in-flight`), with a photo in flight taking the place of its copy on the base branch, and merges each one's marks in from the group files in the combined data (`marksFromGroups`). Removed photos, ones whose JSON couldn't be read, and ones with no ID yet can't be compared. The rules are in the plugin's `utils/group-files.ts`, `utils/groups.ts`, `utils/unselected.ts`, `hooks/use-groups.ts`, `hooks/use-compare-edits.ts` and `routes/compare/-hooks/use-discard-images.ts`.

> **Frontend analogy:** there's no "groups" table. Each group file is a row with its own primary key and a list of photo IDs, like a playlist that names its songs: the photo record never learns it's in a contest. The page turns the groups back into a lookup by photo (`marksFromGroups`) in `useMemo`, like building an index over the playlists so each song can say which one it's on.
