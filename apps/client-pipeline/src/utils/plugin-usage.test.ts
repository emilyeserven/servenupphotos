import assert from "node:assert/strict";
import { test } from "node:test";
import type { PluginUsage } from "#queries/plugins";
import { unusedPluginIds, usageNote } from "#utils/plugin-usage";

/** A plugin's usage with nothing in it, with more's fields over it. */
function usage(id: string, more: Partial<PluginUsage> = {}): PluginUsage {
  return { id, keepsData: true, files: 0, photos: 0, settings: false, localFiles: 0, ...more };
}

test("lists every kind of data a plugin has", () => {
  assert.deepEqual(usageNote(usage("trips", { files: 12, photos: 1 })), {
    unused: false,
    label: "12 files · 1 photo",
  });
  assert.deepEqual(
    usageNote(usage("post-to-instagram", { keepsData: false, settings: true, localFiles: 2 })),
    { unused: false, label: "settings saved · 2 local files" },
  );
});

test("calls a plugin with no data unused, saying whether it ever keeps any", () => {
  assert.deepEqual(usageNote(usage("books")), { unused: true, label: "No saved data" });
  assert.deepEqual(usageNote(usage("grid", { keepsData: false })), {
    unused: true,
    label: "Keeps no data of its own",
  });
});

test("picks out the plugins without data", () => {
  const ids = unusedPluginIds([usage("books"), usage("trips", { files: 3 }), usage("grid")]);
  assert.deepEqual([...ids], ["books", "grid"]);
});
