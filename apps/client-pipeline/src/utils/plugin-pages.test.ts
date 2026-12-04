import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { pluginOfPage } from "#utils/plugin-pages";

describe("pluginOfPage", () => {
  const plugins = ["printing"];

  it("names the plugin a page is under", () => {
    assert.equal(pluginOfPage("/printing", plugins), "printing");
    assert.equal(pluginOfPage("/printing/queue", plugins), "printing");
  });

  it("leaves the pipeline's own pages alone", () => {
    assert.equal(pluginOfPage("/", plugins), undefined);
    assert.equal(pluginOfPage("/printing-tips", plugins), undefined);
    assert.equal(pluginOfPage("/settings/printing", plugins), undefined);
  });
});
