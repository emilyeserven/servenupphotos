import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { pluginOfPage, pluginPageOn } from "#utils/plugin-pages";
import { pluginPages } from "#utils/plugins.gen";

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

describe("pluginPageOn", () => {
  const plugin = pluginPages[0] ?? "tags";
  const routes = { "/": 1, "/gallery": 1, [`/${plugin}/`]: 1, [`/${plugin}/$id`]: 1 };

  it("opens the pipeline's own pages", () => {
    assert.equal(pluginPageOn("/gallery", routes, []), true);
  });

  it("opens a plugin's page only while the plugin is on, or before the list is read", () => {
    assert.equal(pluginPageOn(`/${plugin}/$id`, routes, [plugin]), true);
    assert.equal(pluginPageOn(`/${plugin}`, routes, [plugin]), true);
    assert.equal(pluginPageOn(`/${plugin}/$id`, routes, []), false);
    assert.equal(pluginPageOn(`/${plugin}/$id`, routes, undefined), true);
  });

  it("never opens a page that isn't in the route tree, as a deleted plugin's", () => {
    assert.equal(pluginPageOn("/gone/$id", routes, ["gone"]), false);
  });
});
