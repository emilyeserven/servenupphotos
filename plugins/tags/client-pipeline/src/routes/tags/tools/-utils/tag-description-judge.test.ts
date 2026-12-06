import assert from "node:assert/strict";
import { test } from "node:test";
import {
  readDescriptionJudgments,
  tagJudgePrompt,
} from "#routes/tags/tools/-utils/tag-description-judge";
import type { Group } from "@servenup/client-pipeline/src/queries/organize";

const tag = (id: string, description = ""): Group => ({ id, name: id, description }) as Group;

const shotengai = tag("shotengai", "a street");
const tags = [shotengai, tag("hanok", "a traditional Korean house")];

test("the judging prompt lists each tag's description and the answer's shape", () => {
  const prompt = tagJudgePrompt([shotengai], tags, []);
  assert.match(prompt, /- "shotengai"\n {2}- Now described as "a street"/);
  assert.match(prompt, /"judgments"/);
  assert.match(prompt, /hanok: a traditional Korean house/);
  assert.doesNotMatch(prompt, /- shotengai: a street/);
});

test("reads good and flagged descriptions, the first judgment of a tag winning", () => {
  const answer = JSON.stringify({
    judgments: [
      {
        tag: "Shotengai",
        good: false,
        reason: "too vague",
        suggestions: [" a shopping street ", "", "a shopping street", "an arcade"],
      },
      { tag: "shotengai", good: true },
      { tag: "hanok", good: true },
      { tag: "nope", good: true },
      { tag: "hanok" },
    ],
  });
  assert.deepEqual(readDescriptionJudgments(answer, tags), {
    found: [
      {
        id: "shotengai",
        description: "a shopping street",
        current: "a street",
        reason: "too vague",
        suggestions: ["a shopping street", "an arcade"],
      },
    ],
    good: ["hanok"],
    unknown: ["nope"],
  });
});

test("a flagged description without suggestions has nothing to save yet", () => {
  const answer = '{"judgments":[{"tag":"hanok","good":false}]}';
  const [found] = readDescriptionJudgments(answer, tags).found;
  assert.equal(found?.description, "");
  assert.deepEqual(found?.suggestions, []);
});

test("an answer without judgments says so", () => {
  assert.throws(() => readDescriptionJudgments("{}", tags), /"judgments"/);
});
