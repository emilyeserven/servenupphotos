import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isCasual,
  isCurrentDraft,
  isDraft,
  isHidden,
  isSetAside,
  leftOffPortfolio,
  titleOf,
} from "#utils/drafts";

test("takes a title trimmed, and none when it's blank or not text", () => {
  assert.equal(titleOf({ title: "  Gate  " }), "Gate");
  assert.equal(titleOf({ title: "   " }), undefined);
  assert.equal(titleOf({ title: 5 }), undefined);
  assert.equal(titleOf(null), undefined);
  assert.equal(titleOf(undefined), undefined);
});

test("counts an untitled photo as a draft, but not a file that couldn't be read", () => {
  assert.equal(isDraft({}), true);
  assert.equal(isDraft({ title: " " }), true);
  assert.equal(isDraft({ title: "Gate" }), false);
  assert.equal(isDraft(undefined), false);
  assert.equal(isDraft(null), false);
});

test("counts an Undecided photo as a draft whatever its title", () => {
  assert.equal(isDraft({ title: "Gate", undecided: true }), true);
  assert.equal(isSetAside({ undecided: true }), true);
  assert.equal(isSetAside({ undecided: "true" }), false);
});

test("reads casual only when it's exactly true", () => {
  assert.equal(isCasual({ casual: true }), true);
  assert.equal(isCasual({ casual: 1 }), false);
  assert.equal(isCasual(undefined), false);
});

test("counts a photo as hidden only when a plugin lists its ID", () => {
  const hidden = new Set([7]);
  assert.equal(isHidden({ id: 7 }, hidden), true);
  assert.equal(isHidden({ id: 8 }, hidden), false);
  assert.equal(isHidden({ id: "7" }, hidden), false);
  assert.equal(isHidden(undefined, hidden), false);
});

test("leaves a draft off the portfolio unless untitled photos are included", () => {
  assert.equal(leftOffPortfolio({}), true);
  assert.equal(leftOffPortfolio({}, true), false);
  assert.equal(leftOffPortfolio({ title: "Gate" }), false);
});

test("always leaves off a casual or hidden photo", () => {
  assert.equal(leftOffPortfolio({ title: "Lunch", casual: true }, true), true);
  assert.equal(leftOffPortfolio({ id: 7, title: "Gate" }, true, new Set([7])), true);
});

test("keeps an Undecided photo off only while drafts are kept", () => {
  assert.equal(leftOffPortfolio({ title: "Gate", undecided: true }), true);
  assert.equal(leftOffPortfolio({ title: "Gate", undecided: true }, true), false);
});

test("isCurrentDraft lists set-aside photos, and untitled ones only when they're kept as drafts", () => {
  const none = new Set<number>();
  assert.equal(isCurrentDraft({ id: 1, title: "A", undecided: true }, false, none), true);
  assert.equal(isCurrentDraft({ id: 1 }, false, none), false);
  assert.equal(isCurrentDraft({ id: 1 }, true, none), true);
  assert.equal(isCurrentDraft({ id: 1 }, true, new Set([1])), false);
});
