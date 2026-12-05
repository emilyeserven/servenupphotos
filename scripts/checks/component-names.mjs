// Checks that every React component file in plugins/ is named for its component in PascalCase
// (`PrintCheckCard.tsx`), as .claude/rules/naming-component-files.md says. Route files, which
// TanStack Router reads as paths, are the .tsx files in src/routes/ outside a `-` folder, and keep
// their names. Exits 1 and lists each file to rename.
import { readdir } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../..");

/** A component file's name: PascalCase words, or its Storybook stories beside it (`PrintCheckCard.stories.tsx`). */
const PASCAL = /^[A-Z][A-Za-z0-9]*(\.stories)?\.tsx$/;

/** Whether a file, from its package's src/, is a route file rather than a component. */
function isRoute(fromSrc) {
  const [top, ...rest] = fromSrc.split(path.sep);
  return top === "routes" && !rest.slice(0, -1).some((dir) => dir.startsWith("-"));
}

const entries = await readdir(path.join(root, "plugins"), { recursive: true, withFileTypes: true });
const found = entries
  .filter((e) => e.isFile() && e.name.endsWith(".tsx") && !e.parentPath.includes("node_modules"))
  .map((e) => path.relative(root, path.join(e.parentPath, e.name)))
  .filter((file) => {
    const [, , , src, ...rest] = file.split(path.sep);
    return src === "src" && !isRoute(rest.join(path.sep)) && !PASCAL.test(path.basename(file));
  });

if (found.length > 0) {
  for (const file of found) console.error(`${file}: name it for its component, in PascalCase`);
  console.error("See .claude/rules/naming-component-files.md.");
  process.exit(1);
}
console.log("Every component file in plugins/ is named in PascalCase.");
