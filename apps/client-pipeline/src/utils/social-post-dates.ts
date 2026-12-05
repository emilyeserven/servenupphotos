import type { PlannedPostDays } from "#utils/plugin-manifest";
import { type PostedPhotoFile, postsByDay } from "#utils/social-post-days";

/** Each day other photos post on, as YYYY-MM-DD, with those photos' names. */
export type UsedPostDays = Map<string, string[]>;

function addName(used: UsedPostDays, day: string, name: string) {
  const names = used.get(day) ?? [];
  if (!names.includes(name)) used.set(day, [...names, name]);
}

/** The day a plugin plans for each of files that has one, such as its day on the Instagram calendar. */
function addPlannedDays(used: UsedPostDays, files: PostedPhotoFile[], planned: PlannedPostDays) {
  for (const file of files) {
    const id = file.data.id;
    const day = typeof id === "number" ? planned.days.get(id) : undefined;
    if (day) addName(used, day, file.name);
  }
}

/**
 * The days photos other than the one at exceptPath already post on platform, from their
 * `socialPosts` and the days switched-on plugins plan for that platform (planned), such as the
 * Instagram calendar's.
 */
export function usedPostDays(
  files: PostedPhotoFile[],
  platform: string,
  exceptPath: string,
  planned: readonly PlannedPostDays[] = [],
): UsedPostDays {
  const others = files.filter((file) => file.path !== exceptPath);
  const used: UsedPostDays = new Map();
  for (const [day, posts] of postsByDay(others, platform)) {
    for (const post of posts) addName(used, day, post.photo.name);
  }
  for (const days of planned) {
    if (days.platform === platform) addPlannedDays(used, others, days);
  }
  return used;
}
