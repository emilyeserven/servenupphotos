// Sample answers for the routes in routes_instagram.go.
import path from "node:path";
import { headPhotos, imagesOf } from "./shared.mjs";

const secret = { set: true, last4: "a1b2" };

/** The settings as the Instagram token's save answers them, abridged to what the card reads. */
const instagramSettings = { instagram: { token: secret } };

/** A queued post of the head's photo i, with its status, at the time given. */
function queuedPost(i, status, at, extra = {}) {
  const { path: filePath, data } = headPhotos[i];
  const day = at.slice(0, 10);
  return {
    id: `${path.basename(filePath, ".json")}-${day}`,
    photoPath: filePath,
    photoName: data.title || data.file,
    day,
    at,
    caption: `${data.title || data.file}.\n\n#streetphotography #travel`,
    altText: "",
    crop: { ratio: "fit", position: 0.5 },
    image: {
      url: imagesOf(data).medium,
      key: `instagram/abc123-${day}.jpg`,
      width: 1440,
      height: 1800,
    },
    status,
    ...extra,
  };
}

/** The queue: one posted, one failed, two waiting. */
function queueFixture() {
  return [
    queuedPost(0, "posted", "2026-10-20T13:00:00Z", {
      published: { mediaId: "1790000000", permalink: "https://www.instagram.com/p/sample/" },
      postedAt: "2026-10-20T13:00:12Z",
    }),
    queuedPost(1, "failed", "2026-10-21T13:00:00Z", {
      error: "Instagram said: The aspect ratio is not supported.",
    }),
    queuedPost(2, "queued", "2026-10-23T13:00:00Z"),
    queuedPost(3, "queued", "2026-10-24T17:30:00Z"),
  ];
}

/** The sample answers for the Instagram queue and token routes, keyed "METHOD /api/path". */
export function instagramFixtures() {
  const posts = queueFixture();
  const waiting = posts[2];
  return {
    "GET /api/instagram/queue": { posts },
    [`PUT /api/instagram/queue/${waiting.id}`]: ({ body }) => ({
      ...waiting,
      ...body,
      status: "queued",
    }),
    [`DELETE /api/instagram/queue/${waiting.id}`]: { deleted: true },
    [`POST /api/instagram/queue/${waiting.id}/publish`]: {
      ...waiting,
      status: "posted",
      published: { mediaId: "1790000001", permalink: "https://www.instagram.com/p/sample2/" },
    },
    "PUT /api/settings/instagram": instagramSettings,
    "POST /api/settings/instagram/test": {
      ok: true,
      message: "Connected to Instagram as @servenupphotos.",
    },
  };
}
