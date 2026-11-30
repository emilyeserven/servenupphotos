# Bulk Upload

**Bulk Upload** (`/bulk-upload`, or the icon on the right of the sidebar's **Upload** button, which opens it in a modal) adds many photos to the batch at once. Drop JPEGs on it or click it to choose them, and each one goes through the same steps as a photo on the [Photo page](saving-to-github.md), with defaults in place of the choices made there:

1. **Analyze**: its EXIF and colors are read (`POST /api/exif`).
2. **Check**: it's looked for in the saved photo data, `ALLPHOTOS.json` on the Settings branch and the open **Add photo data** pull request's files, exactly as the Photo page does. A photo already there is skipped and links to where it was found. When a place can't be read, the photo is still added, with a warning.
3. **Upload**: the photo, its resized versions and its Square Thumbnail go to R2 (`POST /api/upload`). The Square Thumbnail is cut from the middle square, as the Photo page starts with.
4. **Add to Batch**: its JSON is saved to the photo data pull request (`POST /api/photos/github`), named after its file name and without a title, so it's a [draft](drafts.md) the portfolio doesn't show until it's named (or, with drafts turned off in Settings, the portfolio shows its file name). It's in no albums, tags or places yet.

Photos go one at a time, in the order they were chosen, so their saves never race each other to open the pull request. Each row shows the step it's on, and the bar above them how many are done. The top-right sync button counts each added photo as it's saved, the same as with Add to Batch, and **Commit** adds them all to `ALLPHOTOS.json` at once.

Once a photo is added, its **Edit** button opens it on Edit Photo to give it a title, a different square, albums or tags. The queue keeps going while you're there, or with the modal closed, and is still there when you come back, on the page or in the modal (until the app is reloaded).

The main half of the sidebar's **Upload** button opens a modal for one photo instead; choosing it opens it on the Photo page, analyzed as if it had been chosen there.

When a step fails, the row says why and **Retry** picks up from that step: a photo that was uploaded isn't uploaded again. Anything but a JPEG fails straight away. When R2 already has a different photo under the same name, the row links to it and offers a new name, the first free one such as `img-0001-2`, which can be changed: **Rename and upload** uploads it under that name (and, for a photo without a title, saves its JSON under it too), and **Keep name** uploads it anyway (as the Photo page's "keep the name"). When its JSON's name is already taken, on GitHub or waiting for Commit, the row offers a free one the same way, and **Rename and save** saves it under that name without uploading it again. **Clear finished** takes the added and skipped photos off the list, and an added photo's × hides just that one once you're done with it (it stays in the batch).

> **Frontend analogy:** it's a download manager's queue. Every file is a row with its own progress and its own retry button, but only one downloads at a time, and a failed one doesn't hold up the rest.

## From Google Drive

Under the drop zone, **From Google Drive** takes the link of a Drive folder or a single photo, copied from Drive's **Share** dialog with General access set to **Anyone with the link**. **Download** reads the link (`GET /api/photos/drive?link=…`), then downloads each JPEG through the pipeline (`GET /api/photos/drive/{id}`), one at a time, and adds it to the queue as soon as it's down, where it goes through the same four steps as a dropped photo. Only the JPEGs directly in the folder are read: other files and folders inside it are left out and named under the box. A line under the box says how far it has got ("Downloading 2 of 12 photos from Google Drive…"), and a photo Drive wouldn't send is listed with why. The downloads are kept in `stores/drive-import.ts`, not on the page, so they carry on when the modal closes.

The backend (`internal/gdrive`) needs no Google account or API key. It lists a folder from Drive's embedded folder view (`drive.google.com/embeddedfolderview?id=…`, the plain page Drive serves to show a shared folder inside another site) and downloads each file from `drive.usercontent.google.com/download`. A folder or file that isn't shared comes back as Drive's sign-in page, and the pipeline answers "Google Drive didn't share it" with how to share it. The embedded view isn't a documented Google API, so if Drive changes it, listing a folder stops working while single-photo links keep going. The BFF waits up to 3 minutes for each photo ([BFF timeouts](bff-timeouts.md)).

> **Frontend analogy:** the browser can't `fetch()` from Drive itself, since Drive doesn't send CORS headers, so the Go backend is a small proxy: like a dev server's `/api` proxy, it fetches the file server-side and hands the bytes back from the pipeline's own origin, where the page turns them into a `File` just like one dropped from the desktop.

## The upload queue

Bulk Upload's queue is the app's one upload queue. The Photo page's **Upload & save** button (next to Upload to R2 and Save, until the photo is uploaded there) hands the analyzed photo to it with its title and other details, its square, albums and tags, and the queue uploads it and saves its JSON while you go on to other pages. Changes made on the Photo page after that aren't saved with it; change it afterward with Edit. While the queue has anything in it, the Dashboard shows it, with the same rows and buttons.

## Choosing a photo on the Photo page

Until a photo is chosen, a **Saved photo** card sits beside the Photo page's upload card. Its **Choose a saved photo** opens a modal listing the photos in the photo data pull request (marked "In the batch") and those in the portfolio, with a search by title or file name; picking one opens it on Edit Photo. Once a photo is chosen, the card goes away and a **Choose another photo** button next to the page's title (and Edit Photo's) opens the same modal, with an **Upload** tab for a new photo from this computer.

## Progress on the sync button

Dropping photos in the Bulk Upload modal closes it, so you can carry on while they upload. While any photo in the queue isn't done yet, the top-right sync button starts with a ring of how many are, such as "2/6", and its panel lists the queue above the batch's counts, with the same rows and buttons and a link to the Dashboard.
