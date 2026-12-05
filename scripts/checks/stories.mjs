// Checks that every React component file has a Storybook story file beside it
// (`camera-picker.tsx` → `camera-picker.stories.tsx`), as docs/storybook.md says. A component file
// is a .tsx file in a `components/` or route-colocated `-components/` folder of a host's src/,
// shared/ or a plugin part's src/. Exits 1 and lists each component without one.
import { existsSync } from "node:fs";
import { readdir } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../..");

/** The folders whose components need stories, from the root. */
const FOLDERS = ["apps/client-pipeline/src", "apps/portfolio/src", "shared/components", "plugins"];

/** Whether a file, from the root, is a component file rather than a story, route or other code. */
function isComponent(file) {
  if (!file.endsWith(".tsx") || file.endsWith(".stories.tsx")) return false;
  return file.split(path.sep).some((dir) => dir === "components" || dir === "-components");
}

/** Every component file under a folder, from the root. */
async function componentsIn(folder) {
  const entries = await readdir(path.join(root, folder), { recursive: true, withFileTypes: true });
  return entries
    .filter((e) => e.isFile() && !e.parentPath.includes("node_modules"))
    .map((e) => path.relative(root, path.join(e.parentPath, e.name)))
    .filter(isComponent);
}

const files = (await Promise.all(FOLDERS.map(componentsIn))).flat();
const missing = files.filter(
  (file) => !existsSync(path.join(root, file.replace(/\.tsx$/, ".stories.tsx"))),
);

if (missing.length > 0) {
  for (const file of missing)
    console.error(`${file}: add ${path.basename(file, ".tsx")}.stories.tsx beside it`);
  console.error(
    `${missing.length} of ${files.length} components have no story. See docs/storybook.md.`,
  );
  process.exit(1);
}
console.log(`Every component has a story (${files.length} components).`);
