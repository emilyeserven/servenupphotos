# Portfolio Likes

Visitors can like photos on the portfolio and see them on **My Likes** (`/likes`). Likes belong to the browser: nothing is sent to GitHub or the pipeline, and there's no account. My Likes is in the site menu, with the other plugins' pages after the lesser views, but has no tile on the [homepage](../../../docs/portfolio-homepage.md).

## The plugin

Liking on the portfolio is the portfolio part of the [Likes plugin](README.md) (`plugins/likes/portfolio`), beside its pipeline pages, User Likes and Shared Likes. The part has the My Likes page (`src/routes/likes/`), the viewer's heart button (`src/components/LikeButton.tsx`, in the `photo-viewer.end-buttons` slot), its double tap and Z and X keys (`src/utils/viewer-likes.ts`, the manifest's `photoViewer`) and the browser's saved likes (`src/utils/likes.ts`). While the plugin is switched off in the pipeline's Settings, the next portfolio build has no heart button, no My Likes in the site menu and `/likes` is Not Found; a double tap and Z and X do nothing. The likes saved in a visitor's browser stay there, so they come back when the plugin is switched on again.

> **Frontend analogy:** the photo viewer doesn't import anything from Likes. It asks every switched-on plugin's manifest for a `photoViewer` object, like a component that takes optional `onDoubleClick` and `keyBindings` props, and with no plugin passing them the gestures are simply unbound.

## Liking a photo

In the [photo viewer](../../../docs/photo-viewer.md), **double tapping** (or double clicking) the photo likes it, and a heart pops over it for a moment. The **heart** button, to the left of the eye button, shows whether the photo is liked (filled red) and likes or unlikes it. A double tap only ever likes; unliking is the heart button's job.

On a keyboard, as in Lightroom's pick and unpick keys, **Z** likes the photo and **X** unlikes it, each popping a heart (or a crossed out heart for X) over the photo, so they show even while the details are hidden. The heart button's tooltip names them. Like the viewer's other keys, they're ignored while Ctrl, Alt or Cmd is held (so Ctrl+Z isn't a like) or while typing in a field.

A single tap on the photo does nothing while the details are shown, so it can't be mistaken for the start of a double tap. While the details are hidden, a single tap brings them back, but only once 300ms have passed without a second tap, so a double tap there likes the photo and leaves the details hidden (`utils/use-taps.ts`).

> **Frontend analogy:** `useTaps` is a debounce on `click`: the first click starts a 300ms timer for the single-tap action, and a second click inside that window cancels it and runs the double-tap action instead. `touch-action: manipulation` on the photo stops mobile browsers from zooming on a double tap, while pinch-zoom still works.

## What's saved

Two entries in the browser's `localStorage`, read once on load and kept in memory (`shared/utils/stored-value.ts`, the plugin's `src/utils/likes.ts`):

| Key | Holds |
| --- | --- |
| `servenup-liked-photos` | The liked photos' ids (the `id` in their JSON), most recently liked first |
| `servenup-like-comments` | The visitor's own comment on each liked photo, by id |

Every page reading them re-renders on a change, including a change made in another tab. A comment stays when its photo is unliked, so liking it again brings it back. A liked photo that's no longer in `ALLPHOTOS.json` is left off My Likes. If storage is blocked (some private windows), likes last until the page is reloaded.

> **Frontend analogy:** it's a tiny Zustand store with the `persist` middleware, written by hand with `useSyncExternalStore` so the portfolio doesn't need another dependency.

## My Likes

The page lists the liked photos, most recently liked first. Each row has the photo's thumbnail (which opens the photo viewer, moving through the liked photos), its title and date, a box for the visitor's own comment, saved as they type, and a red heart that unlikes it. Unliking from the viewer leaves the photo in place until the viewer closes, so the ‹ › buttons don't jump.

Above the rows is **Send to the photographer**: text to copy with a **Copy** button, and a toggle for the message service it's going through, kept in the URL:

| Service | URL | The text |
| --- | --- | --- |
| **Discord** (default) |  | A Markdown list of titles linking to each photo, then the visitor's comment, if it has one |
| **Messenger / Text** | `?service=text` | Only the ids, comma separated: `281, 284, 286` |

A Discord line looks like `- [Castle Door](https://servenupphotos.net/photos/284/): love the light`. Discord shows the title as a link; Messenger and text messages don't render Markdown, so they get just the ids. The links go to each photo's own page (see [Sharing a photo](../../../docs/photo-viewer.md#sharing-a-photo)), on whichever host the page is served from.

The photographer pastes either one into the pipeline's likes import, which reads the ids from the `/photos/<id>/` links or the comma separated list, so both formats need to stay as they are.

## Analytics

On the published site, liking and unliking send Umami events named `like` and `unlike`, with the photo's id as `photo` (see [Portfolio analytics](../../analytics/docs/README.md)). Comments are never sent.
