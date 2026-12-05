import { compareGroupOf, compareGroups, isWinner } from "#utils/groups";
import { isUnselected } from "#utils/unselected";
import type { ContactSheet } from "@servenup/client-pipeline/src/queries/contact-sheets";
import {
  type AutogroupPhoto,
  type AutogroupScope,
  asPromptPhoto,
  autogroupPhotos,
  byTaken,
} from "@servenup/client-pipeline/src/utils/compare-autogroup";
import type { ComparePhoto } from "@servenup/client-pipeline/src/utils/compare-groups";
import { lookAtPhotos, tileNote } from "@servenup/client-pipeline/src/utils/contact-sheets";
import { titleOf } from "@servenup/client-pipeline/src/utils/drafts";

/** What Autogroup asks about: which photos, and whether the LLM may change the groups there are. */
export interface AutogroupOptions {
  scope: AutogroupScope;
  /** Sends the compare groups there are, so the LLM can add photos to them, combine them or remove them. */
  withGroups: boolean;
}

/** The photos Autogroup can ask about, unselected photos left out since their images may be gone. */
function selected(photos: ComparePhoto[]): ComparePhoto[] {
  return photos.filter((photo) => !isUnselected(photo.data));
}

/** A compare group there is already, as the prompt shows it. */
export interface ExistingGroup {
  name: string;
  /** Its photos, oldest first, including any without an image, which the prompt leaves out. */
  photos: AutogroupPhoto[];
}

/** What one Autogroup prompt asks about: photos in no group, and the compare groups there are. */
export interface AutogroupAsk {
  /** The photos in no group, oldest first. */
  loose: AutogroupPhoto[];
  /** The compare groups there are, empty unless the LLM may change them. */
  groups: ExistingGroup[];
}

/**
 * What Autogroup asks about: the drafts or every photo in no group, oldest first, leaving out
 * unselected photos (their images may be gone) and photos without an image, and, when the LLM may
 * change them, every compare group with its photos.
 */
export function autogroupAsk(photos: ComparePhoto[], options: AutogroupOptions): AutogroupAsk {
  const loose = autogroupPhotos(
    selected(photos).filter((photo) => !compareGroupOf(photo.data)),
    { scope: options.scope },
  );
  return { loose, groups: options.withGroups ? existingGroups(photos) : [] };
}

/** Every compare group there is among the photos, each with its photos, oldest first. */
export function existingGroups(photos: ComparePhoto[]): ExistingGroup[] {
  return compareGroups(photos).map((group) => ({
    name: group.name,
    photos: group.photos.map(asPromptPhoto).toSorted(byTaken),
  }));
}

/**
 * Every photo an answer can name, as the prompt would show it: the ones in the prompt, then every
 * other photo that isn't unselected, so an answer written for another prompt still applies.
 */
export function answerablePhotos(ask: AutogroupAsk, photos: ComparePhoto[]): AutogroupPhoto[] {
  const asked = askedPhotos(ask);
  const keys = new Set(asked.map((entry) => entry.key));
  const others = selected(photos)
    .map(asPromptPhoto)
    .filter((entry) => !keys.has(entry.key));
  return [...asked, ...others];
}

/** The photos the prompt links, in its order: the ones in no group, then each group's with an image. */
export function linkedPhotos(ask: AutogroupAsk): AutogroupPhoto[] {
  return [
    ...ask.loose,
    ...ask.groups.flatMap((group) => group.photos.filter((entry) => entry.imageUrl !== "")),
  ];
}

/** Every photo in the prompt, loose or in a group. */
export function askedPhotos(ask: AutogroupAsk): AutogroupPhoto[] {
  return [...ask.loose, ...ask.groups.flatMap((group) => group.photos)];
}

/** What a photo's line adds after its name to say where it is on the contact sheets, or "". */
type TileNote = (entry: AutogroupPhoto) => string;

/**
 * One photo's part of the prompt: its name, its tile on the contact sheets when there are any, its
 * image, when it was taken, its title, and whether it won.
 */
function photoSection(entry: AutogroupPhoto, tile: TileNote): string {
  const lines = [`Photo "${entry.key}"${tile(entry)}: ${entry.imageUrl}`];
  if (entry.takenAt) lines.push(`- Taken: ${entry.takenAt}`);
  const title = titleOf(entry.photo.data);
  if (title) lines.push(`- Title: ${title}`);
  if (isWinner(entry.photo)) lines.push("- Picked as a winner of its group");
  return lines.join("\n");
}

/** One group's part of the prompt: its name, then each of its photos with an image. */
function groupSection(group: ExistingGroup, tile: TileNote): string {
  const shown = group.photos.filter((entry) => entry.imageUrl !== "");
  return `Group "${group.name}" (${shown.length} photos):
${shown.map((entry) => photoSection(entry, tile)).join("\n")}`;
}

/** The groups there are, and what the LLM may do with them, when it may change them. */
function groupsSection(groups: ExistingGroup[], tile: TileNote): string {
  if (groups.length === 0) return "";
  return `

Compare groups I have already (${groups.length}):

${groups.map((group) => groupSection(group, tile)).join("\n\n")}`;
}

/** The rules about the groups there are, when the prompt sends them. */
function groupRules(groups: ExistingGroup[]): string {
  if (groups.length === 0) return "";
  return `
- You can change the compare groups I have already:
  - Add photos to one of them: put it in "groups" with its name exactly as listed, and list only the photos to add.
  - Combine groups that are too similar to each other: list them in "merge" with the name for the combined group, one of theirs or a new one.
  - Remove a group whose photos aren't too similar after all: list it in "remove" with why. Its photos just leave the group.
  - Moving a photo out of one of my groups into another group is fine. Leave my groups as they are when they're fine.`;
}

/** The example answer, with "merge" and "remove" only when the prompt sends the groups there are. */
function answerShape(groups: ExistingGroup[]): string {
  const group = `    { "name": "Lantern Street at Dusk", "photos": ["20161216_092741", "20161216_092745", "20161218_220416"] }`;
  if (groups.length === 0) return `{\n  "groups": [\n${group}\n  ]\n}`;
  return `{
  "groups": [
${group}
  ],
  "merge": [
    { "groups": ["Harbor Boats", "Boats at the Pier"], "name": "Harbor Boats" }
  ],
  "remove": [
    { "group": "Red Doors", "reason": "The two doors are on different streets and framed differently." }
  ]
}`;
}

/**
 * The prompt to paste into a chat with an LLM, linking each photo's Small image (and the contact
 * sheets made of them, when there are any) and asking which of
 * them are too similar to all be posted, not only near duplicates, so they can be weighed
 * head-to-head in a compare group, and, when it sends them, how to change the groups there are,
 * with the answer as JSON the Autogroup page reads.
 */
export function autogroupPrompt(ask: AutogroupAsk, sheets?: ContactSheet[]): string {
  const { loose, groups } = ask;
  const order = new Map(linkedPhotos(ask).map((entry, index) => [entry.key, index]));
  const tile: TileNote = (entry) => tileNote(sheets, order.get(entry.key) ?? -1);
  const tidy =
    groups.length > 0 ? ", and tell me how to tidy the compare groups I have already" : "";
  return `Look at these photos and group the ones that are too similar to each other to all be worth posting, so I can compare each group side by side and keep only the best${tidy}.

Each photo's name is in quotes, followed by a link to a small version of it. ${lookAtPhotos(sheets, "Open every link and look at the photos themselves.")}

Photos not in a group yet (${loose.length}):

${loose.map((entry) => photoSection(entry, tile)).join("\n\n") || "None."}${groupsSection(groups, tile)}

Rules:
- I'm not only looking for duplicates. Group photos that are generally too similar: someone scrolling the portfolio would feel they'd seen it already. That includes near-identical frames, but also the same subject, scene or view shot another time or from another angle, and photos with the same composition, framing or idea, even when they were taken on different days or in different places.
- Don't group photos that only share a broad theme, a color or a place but look clearly different, such as two street photos of different scenes in the same city.
- The times they were taken can help, since photos taken close together are often similar, but look at the photos to decide.
- A group can have any number of photos, 2 or more: put every photo that's too similar to the others in the same group, however many there are. Leave out any photo that isn't too similar to another here.
- A photo goes in at most one group.
- Name each new group in a few words saying what its photos show, in Title Case, such as "Lantern Street at Dusk".${groupRules(groups)}
- Answer with only this JSON, with nothing before or after it, naming each photo and group by its name in quotes above:
${answerShape(groups)}
- Leave a list empty when there's nothing for it.`;
}
