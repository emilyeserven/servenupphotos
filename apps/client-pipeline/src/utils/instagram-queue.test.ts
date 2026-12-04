import assert from "node:assert/strict";
import { test } from "node:test";
import type { QueuedInstagramPost } from "@/queries/instagram";
import {
  canPublish,
  cropPreview,
  cutSide,
  linksToSave,
  queueBlocker,
  queueId,
  queueSource,
  shownTime,
  targetRatio,
  withHashtags,
} from "@/utils/instagram-queue";
import type { PostedPhotoFile } from "@/utils/social-post-days";

test("a 3:4 portrait is cut to 4:5 along its height", () => {
  const crop = { ratio: "fit" as const, position: 0.25 };
  assert.equal(targetRatio(crop, 3000, 4000), 0.8);
  assert.equal(cutSide(crop, 3000, 4000), "height");
  assert.deepEqual(cropPreview(crop, 3000, 4000), { aspectRatio: 0.8, objectPosition: "50% 25%" });
});

test("a shape Instagram takes is kept whole", () => {
  assert.equal(cutSide({ ratio: "fit", position: 0.5 }, 1200, 1000), null);
});

test("a square from a landscape is cut along its width", () => {
  const crop = { ratio: "1:1" as const, position: 1 };
  assert.equal(cutSide(crop, 6000, 4000), "width");
  assert.equal(cropPreview(crop, 6000, 4000).objectPosition, "100% 50%");
});

test("a photo's post on a day has one queue ID", () => {
  assert.equal(queueId("data/photos/lantern.json", "2026-12-05"), "lantern-2026-12-05");
});

function file(posts: unknown[]): PostedPhotoFile {
  return {
    path: "data/photos/lantern.json",
    data: { socialPosts: posts },
    name: "Lantern",
    image: null,
    inFlight: false,
  };
}

function queued(status: QueuedInstagramPost["status"]): QueuedInstagramPost {
  return {
    id: "lantern-2026-12-05",
    photoPath: "data/photos/lantern.json",
    photoName: "Lantern",
    day: "2026-12-05",
    at: "2026-12-05T14:00:00Z",
    caption: "Late light.",
    altText: "",
    crop: { ratio: "fit", position: 0.5 },
    image: { url: "", key: "", width: 1440, height: 1800 },
    status,
    published:
      status === "posted"
        ? { mediaId: "m1", permalink: "https://www.instagram.com/p/abc/" }
        : undefined,
  };
}

const scheduled = {
  platform: "instagram",
  status: "scheduled",
  date: "2026-12-05",
  url: "",
  caption: "Late light.",
  hashtags: [],
};

test("a posted post's link goes on the photo's Instagram post that day", () => {
  const [link] = linksToSave([queued("posted")], [file([scheduled])]);
  assert.equal(link?.path, "data/photos/lantern.json");
  assert.equal(link?.value[0]?.url, "https://www.instagram.com/p/abc/");
});

test("nothing is saved before it's posted, or when the post has its link", () => {
  assert.deepEqual(linksToSave([queued("queued")], [file([scheduled])]), []);
  const linked = { ...scheduled, url: "https://www.instagram.com/p/abc/" };
  assert.deepEqual(linksToSave([queued("posted")], [file([linked])]), []);
});

test("hashtags the caption doesn't have go on the end", () => {
  assert.equal(withHashtags("Late light. #nyc", ["NYC", "street"]), "Late light. #nyc\n\n#street");
  assert.equal(withHashtags("Late light.", []), "Late light.");
});

test("a photo with its original and size can be queued once there's a token and a day", () => {
  const data = {
    width: 3000,
    height: 4000,
    altText: "A lantern.",
    images: { key: "photos/a.jpg", medium: "m.webp" },
  };
  const source = queueSource(data);
  assert.deepEqual(source, {
    originalKey: "photos/a.jpg",
    src: "m.webp",
    width: 3000,
    height: 4000,
    altText: "A lantern.",
  });
  assert.equal(queueBlocker(true, "2026-12-05", source), undefined);
  assert.equal(queueBlocker(false, "2026-12-05", source), "token");
  assert.equal(queueBlocker(true, "", source), "day");
  assert.equal(
    queueBlocker(true, "2026-12-05", queueSource({ width: 3000, height: 4000, images: {} })),
    "original",
  );
});

test("only a waiting or failed post can be posted now", () => {
  assert.equal(canPublish(queued("queued")), true);
  assert.equal(canPublish(queued("failed")), true);
  assert.equal(canPublish(queued("posted")), false);
  assert.equal(shownTime(queued("queued")).toISOString(), "2026-12-05T14:00:00.000Z");
});
