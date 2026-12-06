// The Go plugin contract reference: the fields of plugin.Plugin, plugin.Services and
// plugin.DataKind, and which plugins set each.
import {
  goLiterals,
  goStruct,
  listed,
  pluginIds,
  pluginLink,
  registrationOf,
} from "../reference-source.mjs";

/** The plugins whose `plugin.DataKind{…}` literals (or registration) set each field, by field name. */
async function settersOf(read) {
  const by = new Map();
  for (const id of await pluginIds()) {
    for (const field of await read(id)) by.set(field, [...new Set([...(by.get(field) ?? []), id])]);
  }
  return by;
}

/** One struct's fields as a list, with who sets each when `setters` is given. */
async function fieldList(file, name, setters, everyone = Infinity) {
  const fields = (await goStruct(file, name)).filter((f) => f.name);
  const who = (ids) =>
    ids.length >= everyone ? "every plugin" : listed(ids.map(pluginLink), "no plugin");
  return fields
    .map((f) => {
      const by = setters ? ` Set by ${who(setters.get(f.name) ?? [])}.` : "";
      return `- \`${f.name}\` (\`${f.type}\`): ${f.doc || "*No description.*"}${by}`;
    })
    .join("\n");
}

export default {
  title: "Go plugin contract",
  summary:
    "Every field of `plugin.Plugin`, `plugin.Services` and `plugin.DataKind` in `apps/be-pipeline/plugin`, the package a plugin's Go part imports, with its doc comment and the plugins that set it.",
  async body() {
    const registered = await settersOf(async (id) => (await registrationOf(id))?.fields ?? []);
    const goPlugins = (await Promise.all((await pluginIds()).map(registrationOf))).filter(
      Boolean,
    ).length;
    const kinds = await settersOf(async (id) =>
      (await goLiterals(`plugins/${id}/be-pipeline`, "plugin.DataKind")).flat(),
    );
    return [
      "## `plugin.Plugin`\n\nWhat a plugin's `init` passes to `plugin.Register` (`plugin/plugin.go`).",
      await fieldList("apps/be-pipeline/plugin/plugin.go", "Plugin", registered, goPlugins),
      "## `plugin.Services`\n\nWhat the host hands a plugin's `Routes`, `Start` and `PhotoSaved` (`plugin/plugin.go`).",
      await fieldList("apps/be-pipeline/plugin/plugin.go", "Services"),
      "## `plugin.DataKind`\n\nA kind of photo data file a plugin keeps (`plugin/data.go`). Kinds made with `plugin.PhotoKeyKind` or `plugin.PhotoValueKind` set their fields there, so they don't show as setters here.",
      await fieldList("apps/be-pipeline/plugin/data.go", "DataKind", kinds),
    ].join("\n\n");
  },
};
