import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { readLocalizationAnswer } from "#utils/localization-answer";

describe("readLocalizationAnswer", () => {
  it("keeps the fields of each name asked about and lists the IDs that weren't", () => {
    const answer = `Here you go:
\`\`\`json
{ "localizations": [
  { "id": "city-seoul", "romanization": " Seoul ", "pronunciation": "", "localScript": "서울" },
  { "id": "city-busan", "romanization": "Busan", "localScript": 3 }
] }
\`\`\``;
    assert.deepEqual(readLocalizationAnswer(answer, ["city-seoul"]), {
      fields: { "city-seoul": { romanization: "Seoul", pronunciation: "", localScript: "서울" } },
      unknown: ["city-busan"],
    });
  });

  it("throws when there's no answer to read", () => {
    assert.throws(() => readLocalizationAnswer("no JSON here", ["city-seoul"]));
  });
});
