import {
  DESCRIPTION_RULES,
  TAGS_ARE_FOR,
  type TagDescriptionAnswer,
  type TagDescriptionsRead,
  currentDescription,
  findTag,
  styleExamples,
  tagSection,
} from "#routes/tags/tools/-utils/tag-description-prompt";
import type { Group } from "@servenup/client-pipeline/src/queries/organize";
import type { CombinedPhoto } from "@servenup/client-pipeline/src/utils/group-photos";
import { readPastedList } from "@servenup/client-pipeline/src/utils/pasted-json";

/** How many new descriptions the judging prompt asks for, at most, for each description that isn't good. */
const MAX_SUGGESTIONS = 3;

/**
 * The prompt to paste into a chat with an LLM, asking it to judge the description each tag in
 * `batch` has now against the description rules, and to suggest new ones for those that aren't
 * good, with the answer as JSON `readDescriptionJudgments` reads.
 */
export function tagJudgePrompt(batch: Group[], tags: Group[], photos: CombinedPhoto[]): string {
  return `Judge the description each of these ${batch.length} tags has now, and suggest new descriptions for the ones that aren't good.

${TAGS_ARE_FOR}

${batch.map((tag) => tagSection(tag, tags, photos)).join("\n")}

A good description follows these rules:
${DESCRIPTION_RULES}

Rules:
- Judge each description by whether it follows the rules above and fits how the tag is used. Call it good when it does, even if you'd word it a little differently.
- For each description that isn't good, say in a few words why, and give 1 to ${MAX_SUGGESTIONS} new descriptions that follow the rules, best first.
- Answer with only this JSON, with nothing before or after it, and every tag listed once by its ID in quotes above:
{
  "judgments": [
    { "tag": "a tag whose description is good", "good": true },
    { "tag": "a tag whose description isn't good", "good": false, "reason": "why it isn't good", "suggestions": ["a new description", "another one"] }
  ]
}${styleExamples(tags, batch)}`;
}

/** One entry of the answer's "judgments", as it was written. */
interface JudgmentEntry {
  tag: string;
  good: boolean;
  reason?: unknown;
  suggestions?: unknown;
}

function isJudgmentEntry(value: unknown): value is JudgmentEntry {
  const entry = value as Partial<JudgmentEntry> | null;
  return typeof entry?.tag === "string" && typeof entry.good === "boolean";
}

/** The entry's suggestions, trimmed, without empty or repeated ones, at most `MAX_SUGGESTIONS`. */
function suggestionsOf(entry: JudgmentEntry): string[] {
  const list = Array.isArray(entry.suggestions) ? entry.suggestions : [];
  const texts = list.filter((text) => typeof text === "string").map((text) => text.trim());
  return [...new Set(texts.filter(Boolean))].slice(0, MAX_SUGGESTIONS);
}

/** A description judged not good, with why and its suggestions, the first ready to save. */
function flagged(tag: Group, entry: JudgmentEntry): TagDescriptionAnswer {
  const suggestions = suggestionsOf(entry);
  const reason = typeof entry.reason === "string" ? entry.reason.trim() : "";
  return {
    id: tag.id,
    description: suggestions[0] ?? "",
    current: currentDescription(tag),
    reason,
    suggestions,
  };
}

/** The judgments read so far: the flagged and good tags, the names that aren't tags, and the tags judged. */
interface JudgmentReading {
  found: TagDescriptionAnswer[];
  good: string[];
  unknown: string[];
  seen: Set<string>;
}

/** Adds one judgment to `reading`, unless its tag was judged already, or its name as unknown. */
function readJudgment(reading: JudgmentReading, tags: Group[], entry: JudgmentEntry) {
  const tag = findTag(tags, entry.tag);
  if (!tag) return void reading.unknown.push(entry.tag);
  if (reading.seen.has(tag.id)) return;
  reading.seen.add(tag.id);
  if (entry.good) reading.good.push(tag.id);
  else reading.found.push(flagged(tag, entry));
}

/**
 * The LLM's answer to the judging prompt, read against every tag: the descriptions it judged not
 * good, each with why and its suggested replacements (the first ready to save), the tags it
 * judged good, and the names that aren't tags. The first judgment of a tag wins. Throws, saying
 * why, when the answer has no list of judgments to read.
 */
export function readDescriptionJudgments(answer: string, tags: Group[]): TagDescriptionsRead {
  const readable = tags.filter((tag) => !tag.error);
  const reading: JudgmentReading = { found: [], good: [], unknown: [], seen: new Set() };
  for (const entry of readPastedList(answer, "judgments").filter(isJudgmentEntry))
    readJudgment(reading, readable, entry);
  return { found: reading.found, good: reading.good, unknown: reading.unknown };
}
