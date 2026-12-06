# Post Directly to Instagram

Post Directly to Instagram is a [plugin](../../../docs/plugin-architecture.md) (`plugins/post-to-instagram`) whose queue posts photos to Instagram on its own at a chosen time. It requires the [Instagram](../../instagram/docs/README.md) plugin, whose pages it adds to, so it's off while Instagram is off. Photos are queued from **Planned Posts** (`/instagram/planned`), and the queue is listed on the Instagram page's **Queue** tab (`/instagram?tab=queue`). The Go backend keeps it in `plugins/post-to-instagram/queue.json` next to the settings (`plugins/post-to-instagram/be-pipeline`); a queue kept as `instagram-queue.json` before the plugin existed is moved there on start.

## The plugin

It's on unless it's switched off under **Settings → Plugins**. Off, its Queue tab, its card on Planned Posts and its Settings card are gone, its routes answer 404, and nothing posts; the queue and the token stay saved, and a post whose time came while it was off goes up once it's back on.

- **be-pipeline:** `plugins/post-to-instagram/be-pipeline` registers the plugin, its routes (all under `/post-to-instagram/`) and the scheduler. It cuts photos through `plugin.Services.Photos` and keeps its token through `plugin.Services.Settings`, under `pluginSettings["post-to-instagram"]` in the settings file (a token saved under `instagram` before the plugin existed is moved there).
- **client-pipeline:** `plugins/post-to-instagram/client-pipeline/src/index.ts` fills three slots: `instagram.tab-list` and `instagram.tab-panels` (the Queue tab) and `instagram-planned.photo` (the **Post on Instagram** card), and its `settings` is the token's page in Settings, **Post Directly to Instagram** (`/settings/post-to-instagram`).
- **Fixtures:** `scripts/fixtures/post-to-instagram.mjs`.

## Setting up

Posting uses the [Instagram API with Instagram Login](https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/), which works for a business or creator Instagram account without a Facebook Page. An app that only posts to its owner's own account needs no App Review.

1. In the [Meta App Dashboard](https://developers.facebook.com/apps/), make an app of type **Business**.
2. Add the **Instagram** product, open **API setup with Instagram login**, and add the Instagram account.
3. Press **Generate token** next to the account, and paste the token in the pipeline's **Settings → Post Directly to Instagram**. **Test connection** says which account it posts as.

A token lasts 60 days. The backend [refreshes it](https://developers.facebook.com/docs/instagram-platform/reference/refresh_access_token) once it's a week old, and saves the new one over it, so it doesn't run out while the backend keeps running. If it does run out, paste a new one.

## Queuing a post

Each photo on **Planned Posts** has a **Post on Instagram** card under its caption, shown once there's a token and the photo has a day and its original JPEG in R2:

- **Crop shape.** Instagram's API takes feed photos from 4:5 (portrait) to 1.91:1 (landscape) ([media reference](https://developers.facebook.com/docs/instagram-platform/instagram-graph-api/reference/ig-user/media)). **Nearest Instagram takes**, the default, keeps a photo already in that range whole and crops one outside it, such as a 3:4 or 2:3 portrait, to 4:5 (or a panorama to 1.91:1). **Portrait 4:5**, **Square 1:1** and **Landscape 1.91:1** crop to that shape. The preview shows the photo cut that way, and the slider under it moves the crop from the top to the bottom (or left to right).
- **Time** on the photo's day, in the browser's time zone; 9:00 AM at first.
- **Alt text**, from the photo's own alt text at first.
- The caption is the one the page shows, with the planned post's hashtags added at the end when it doesn't have them.

**Queue for Instagram and go to the next** sends `PUT /api/post-to-instagram/queue/<id>`. The backend reads the photo's original from R2, pixelates its faces as every resized version does (`storage.CutOriginal`, offered to plugins as `Photos.CutOriginal`), cuts the crop, scales it to at most 1440 px wide (the widest Instagram keeps) and puts it in R2 as `instagram/<hash>-<name>.jpg`, a JPEG since that's the only image format the API takes. The post is then saved in the queue, and the page marks the photo's Instagram post **Scheduled**, as **Mark as Scheduled** does. The ID is the photo's file name and day, so queuing the same photo for the same day again replaces the queued post (unless it's posting or posted already).

## Posting

Instagram's API can only post right away: it has no "post at" time. So the backend checks the queue once a minute (`Scheduler.Run`, the plugin's `Start`, which the backend runs at start-up) and posts every queued post whose time has come, in Instagram's [three steps](https://developers.facebook.com/docs/instagram-platform/content-publishing/): make a media container from the JPEG's public R2 link with the caption and alt text, wait until Instagram has read it, then publish it. The post's link is read back and saved with it.

Posts only go out while the backend runs, so it should run somewhere that stays on, such as the Raspberry Pi in the README. A post whose time came while the backend was off goes up as soon as it starts again. A post the backend was sending when it stopped is marked **Failed**, since there's no telling whether it went up; check Instagram before trying it again.

> **Frontend analogy:** the queue is a to-do list saved to a JSON file, and the scheduler is a `setInterval` in the backend that ticks it off. Like a timer in a browser tab, it only fires while the backend is running.

## The Queue tab

The Instagram page's **Queue** tab lists every post soonest first, read again every minute: its JPEG as cut for Instagram, its photo (a link to edit it), when it posts or went up, its size, its caption and its status (**Queued**, **Posting…**, **Posted** or **Failed** with Instagram's message). **Post now** posts a queued one at once (`POST /api/post-to-instagram/queue/<id>/publish`), **Try again** does the same for a failed one, **Remove** takes a post off the queue (`DELETE /api/post-to-instagram/queue/<id>`; its JPEG stays in R2), and **Open on Instagram** opens a posted one.

When a post has gone up, the tab puts its link on the photo's Instagram post for that day, if it has none yet, as a [local edit](../../../docs/combined-data-store.md#local-edits) of its `socialPosts` the sync button counts and **Commit** saves (`linksToSave` in `plugins/post-to-instagram/client-pipeline/src/utils/queue.ts`). The queue itself never writes to GitHub.
