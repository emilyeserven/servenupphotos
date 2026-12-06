import { type Group } from "@servenup/client-pipeline/src/queries/organize";
import type { CombinedPhoto } from "@servenup/client-pipeline/src/utils/group-photos";
import { matchName, readPastedList } from "@servenup/client-pipeline/src/utils/pasted-json";
import { groupId } from "@servenup/shared/utils/entry-ids";
import { count } from "@servenup/shared/utils/words";

/** How many tags with descriptions the prompt shows as examples of the style to write in. */
const STYLE_EXAMPLES = 8;

/** Whether the tag's file was read and has no description yet, or only spaces. */
function undescribed(tag: Group): boolean {
  return !tag.error && !tag.description?.trim();
}

/** The tags without a description, by ID, leaving out the ones in `skip`. */
export function tagsToDescribe(tags: Group[], skip: ReadonlySet<string>): Group[] {
  return tags
    .filter((tag) => undescribed(tag) && !skip.has(tag.id))
    .toSorted((a, b) => a.id.localeCompare(b.id));
}

/** The tags that have a description, to rewrite or judge, by ID, leaving out the ones in `skip`. */
export function describedTags(tags: Group[], skip: ReadonlySet<string>): Group[] {
  return tags
    .filter((tag) => !tag.error && !undescribed(tag) && !skip.has(tag.id))
    .toSorted((a, b) => a.id.localeCompare(b.id));
}

/** A photo's list of tag IDs, as its JSON has it. */
function photoTags(photo: CombinedPhoto): string[] {
  return Array.isArray(photo.tags) ? photo.tags.filter((id) => typeof id === "string") : [];
}

/** The country a photo was taken in, the hand-written one over the one from its GPS. */
function photoCountry(photo: CombinedPhoto): string {
  const country = photo.customCountry || photo.country;
  return typeof country === "string" ? country : "";
}

/** The values in `values` that come up most often, most first, at most `limit` of them. */
function mostCommon(values: string[], limit: number): string[] {
  const counts = new Map<string, number>();
  for (const value of values.filter(Boolean)) counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts]
    .toSorted((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([value]) => value);
}

/** A line under a tag saying `lead` and then `values`, or no line when there are no values. */
function listLine(lead: string, values: string[]): string[] {
  return values.length > 0 ? [`  - ${lead} ${values.join(", ")}`] : [];
}

/** What the photos with the tag say about it: how many there are, where they're from, and the tags they share. */
function usageLines(id: string, photos: CombinedPhoto[]): string[] {
  const tagged = photos.filter((photo) => photoTags(photo).includes(id));
  if (tagged.length === 0) return ["  - No photos have it yet."];
  const others = tagged.flatMap(photoTags).filter((tag) => tag !== id);
  return [
    `  - On ${count(tagged.length, "photo")}`,
    ...listLine("Taken in", mostCommon(tagged.map(photoCountry), 3)),
    ...listLine("Often with", mostCommon(others, 6)),
  ];
}

/** The tag's parent and the tags under it, as lines under the tag. */
function familyLines(tag: Group, tags: Group[]): string[] {
  const children = tags.filter((other) => other.parent === tag.id).map((other) => other.id);
  return [
    ...listLine("A kind of", tag.parent ? [tag.parent] : []),
    ...listLine("More general than", children),
  ];
}

/** The description a tag has now, as a line under it, or no line when it has none. */
function currentLine(tag: Group): string[] {
  const current = currentDescription(tag);
  return current ? [`  - Now described as "${current}"`] : [];
}

/**
 * One tag's part of a description prompt: its ID, then the description it has now, if any, and
 * what's known about it.
 */
export function tagSection(tag: Group, tags: Group[], photos: CombinedPhoto[]): string {
  return [
    `- "${tag.id}"`,
    ...currentLine(tag),
    ...familyLines(tag, tags),
    ...usageLines(tag.id, photos),
  ].join("\n");
}

/** What the tags are for, which every description prompt says before listing them. */
export const TAGS_ARE_FOR = `The tags are for a photography portfolio, where each tag gathers the photos that share a subject or an idea. The portfolio's Tags page shows each description under the tag's name, and its search reads them.`;

/** How a good description is written, as prompt lines, shared by the prompts that write and judge descriptions. */
export const DESCRIPTION_RULES = `- Describe what the tag means in general, not these photos: "a Japanese shopping street, often under a covered arcade", not "the shopping street in these photos".
- Write one phrase or short sentence of about 6 to 20 words, starting in lowercase (unless it starts with a name) and without a full stop at the end.
- For a cultural term, say which culture or language it comes from and what it is, such as "a traditional Korean house with a tiled roof and wooden frame".
- For an everyday word, say what it covers in photos, such as "people riding or parked bicycles" for "bicycles".
- Use the countries and the tags it's often with to tell which meaning a word has, but don't name the countries unless the term belongs to one.`;

/**
 * A few tags outside `batch` that have descriptions, as "tag: description" lines, for the style
 * to match, or "" when no other tag has one.
 */
export function styleExamples(tags: Group[], batch: Group[]): string {
  const inBatch = new Set(batch.map((tag) => tag.id));
  const described = describedTags(tags, inBatch);
  if (described.length === 0) return "";
  const lines = described.slice(0, STYLE_EXAMPLES).map((tag) => `- ${tag.id}: ${tag.description}`);
  return `\n\nDescriptions some tags already have, to match in style:\n${lines.join("\n")}`;
}

/** The prompt's first line: describe the tags, or rewrite the descriptions they have. */
function askLine(count: number, rewrite: boolean): string {
  return rewrite
    ? `Write a new description for each of these ${count} tags, to replace the one it has now.`
    : `Write a short description for each of these ${count} tags.`;
}

/** The rule for rewriting: keep what's right in the description it has now. */
const REWRITE_RULE = `
- Keep what's right in the description each tag has now, and fix what's vague, wrong or out of style.`;

/**
 * The prompt to paste into a chat with an LLM, asking for a short description of each tag in
 * `batch`, with what the photos say about it, and for the answer as JSON `readTagDescriptions`
 * reads. With `rewrite`, it asks for new descriptions to replace the ones the tags have.
 */
export function tagDescriptionPrompt(
  batch: Group[],
  tags: Group[],
  photos: CombinedPhoto[],
  rewrite = false,
): string {
  return `${askLine(batch.length, rewrite)}

${TAGS_ARE_FOR}

${batch.map((tag) => tagSection(tag, tags, photos)).join("\n")}

Rules:
${DESCRIPTION_RULES}${rewrite ? REWRITE_RULE : ""}
- Answer with only this JSON, with nothing before or after it, and every tag listed once by its ID in quotes above:
{
  "descriptions": [
    { "tag": "the tag's ID", "description": "the description" }
  ]
}${styleExamples(tags, batch)}`;
}

/** One description the answer gives, matched to a tag. */
export interface TagDescriptionAnswer {
  id: string;
  /** The description to save: the answer's, or a judged tag's first suggestion ("" when none). */
  description: string;
  /** The description the tag has now, or "" when it has none. */
  current: string;
  /** Why a judged description isn't good, when the answer judges it. */
  reason?: string;
  /** A judged tag's new descriptions to pick from, best first, when the answer judges it. */
  suggestions?: string[];
}

/** What the LLM's answer gives: descriptions for tags there are, and the names that aren't tags. */
export interface TagDescriptionsRead {
  found: TagDescriptionAnswer[];
  unknown: string[];
  /** The tags whose descriptions the answer judged good, when it judges them. */
  good?: string[];
}

/** One entry of the answer's "descriptions", as it was written. */
interface AnswerEntry {
  tag: string;
  description: string;
}

function isAnswerEntry(value: unknown): value is AnswerEntry {
  const entry = value as Partial<AnswerEntry> | null;
  return typeof entry?.tag === "string" && typeof entry.description === "string";
}

/** The answer's "descriptions", each with a tag and a description. */
function answerEntries(answer: string): AnswerEntry[] {
  return readPastedList(answer, "descriptions").filter(isAnswerEntry);
}

/** The tag a name in the answer means: by its ID or name with `matchName`, or by the ID made from it. */
export function findTag(tags: Group[], name: string): Group | undefined {
  const wanted = matchName(name);
  const id = groupId(name);
  return tags.find(
    (tag) => matchName(tag.id) === wanted || matchName(tag.name) === wanted || tag.id === id,
  );
}

/** The answers read so far, by tag ID, and the names that aren't tags. */
interface AnswerReading {
  found: Map<string, TagDescriptionAnswer>;
  unknown: string[];
}

/** The description the tag has now, or "" when it has none. */
export function currentDescription(tag: Group): string {
  return tag.description?.trim() ?? "";
}

/** Adds one entry of the answer to `reading`: its tag's description, unless one came first, or its name as unknown. */
function readEntry(reading: AnswerReading, tags: Group[], entry: AnswerEntry) {
  const tag = findTag(tags, entry.tag);
  const description = entry.description.trim();
  if (!tag) reading.unknown.push(entry.tag);
  else if (description && !reading.found.has(tag.id))
    reading.found.set(tag.id, { id: tag.id, description, current: currentDescription(tag) });
}

/**
 * The LLM's answer to the description prompt, read against every tag: each tag it describes once
 * (the first description wins), with the description trimmed, and the names that aren't tags.
 * Throws, saying why, when the answer has no list of descriptions to read.
 */
export function readTagDescriptions(answer: string, tags: Group[]): TagDescriptionsRead {
  const readable = tags.filter((tag) => !tag.error);
  const reading: AnswerReading = { found: new Map(), unknown: [] };
  for (const entry of answerEntries(answer)) readEntry(reading, readable, entry);
  return { found: [...reading.found.values()], unknown: reading.unknown };
}
