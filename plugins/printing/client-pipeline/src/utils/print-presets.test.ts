import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { presetsProblem } from "#utils/print-presets";

describe("presetsProblem", () => {
  const postcard = { label: "Postcard", width: 4, height: 6, unit: "in" as const };

  it("passes named sizes with both sides", () => {
    assert.equal(presetsProblem([postcard, { ...postcard, label: "A4", unit: "cm" }]), undefined);
    assert.equal(presetsProblem([]), undefined);
  });

  it("asks for a name, a name of its own, and both sides", () => {
    assert.match(presetsProblem([{ ...postcard, label: " " }]) ?? "", /needs a name/);
    assert.match(presetsProblem([postcard, postcard]) ?? "", /its own name/);
    assert.match(presetsProblem([{ ...postcard, height: 0 }]) ?? "", /width and height/);
  });
});
