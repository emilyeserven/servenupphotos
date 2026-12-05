// Makes a local copy of each combined file in apps/portfolio/src/data, such as ALLPHOTOS.local.json,
// PLACES.local.json and GEARPHOTOS.local.json (one per kind in scripts/data-kinds.json), which the portfolio uses
// in place of the committed combined files whenever they have anything in them. It asks, in turn:
//
// 1. The photo pipeline, when it's running locally (PIPELINE_URL, or else http://localhost:8080
//    or http://localhost:5174): the combined files at the open "Add photo data" pull request's
//    head, or the base branch's when none is open, with each kind's files in flight over them, so
//    the changes waiting for Commit show too. Skipped when no pull request is open and nothing is waiting for Commit.
// 2. GitHub: the combined files from the open "Add photo data" pull request on the `origin`
//    repository. Set GITHUB_TOKEN to read a private repository.
// 3. The data folders: every other JSON file in each, as one array sorted by file name, the same
//    way the "Combine photo data" workflow builds the combined files, without draft photos (ones
//    with no title).
//
// `--pipeline-only` skips 2 and 3 and leaves the files as they are when the pipeline isn't
// running; the portfolio's dev server runs it that way on each page load. `--quiet` only prints
// problems. A file is only written when it changes, so the dev server reloads only then. The local
// copies are git-ignored.
import { execFileSync } from "node:child_process";
import { mkdir, readdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

const DATA_PATH = "apps/portfolio/src/data";
const pipelineOnly = process.argv.includes("--pipeline-only");
const quiet = process.argv.includes("--quiet");
const log = quiet ? () => {} : console.log;
const PR_TITLE = "Add photo data";
const root = path.resolve(import.meta.dirname, "..");

/**
 * Each folder of JSON files and the combined file made from them, from scripts/data-kinds.json, the
 * list of kinds the "Combine photo data" workflow reads too. A photo's identity is its file name;
 * every other kind's entries have an ID.
 */
const KINDS = JSON.parse(await readFile(path.join(root, "scripts/data-kinds.json"), "utf8")).map(
  ({ folder, all }) => ({
    folder,
    all: all.replace(/\.json$/, ""),
    identity: folder === "photos" ? "file" : "id",
  }),
);

/** Where the local photo pipeline may be running: as set, `pnpm dev:pipeline` or Docker, then `pnpm dev:docker`. */
const PIPELINE_URLS = process.env.PIPELINE_URL
  ? [process.env.PIPELINE_URL]
  : ["http://localhost:8080", "http://localhost:5174"];

async function pipelineJson(base, apiPath) {
  const res = await fetch(`${base}${apiPath}`, { signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`the pipeline answered ${res.status} for ${apiPath}`);
  return res.json();
}

/** Whether the photo pipeline answers at base with JSON. */
async function answers(base) {
  const res = await fetch(`${base}/api/settings`, { signal: AbortSignal.timeout(2_000) }).catch(
    () => undefined,
  );
  return Boolean(res?.ok && res.headers.get("content-type")?.includes("json"));
}

/** The first pipeline URL that answers, or undefined when none is running. */
async function runningPipeline() {
  for (const base of PIPELINE_URLS) if (await answers(base)) return base;
  return undefined;
}

/** The kind's files in the pull request, as the pipeline's Photos in Flight reads them. */
function inFlightFiles(inFlight, kind) {
  return kind.folder === "photos" ? inFlight.files : (inFlight[kind.folder]?.files ?? []);
}

/**
 * Whether a photo is a draft: it has no title or is set aside as Undecided, so the pipeline's
 * Commit leaves it out of ALLPHOTOS.json unless Settings include untitled photos (see docs/drafts.md).
 */
function isDraft(photo) {
  return photo?.undecided === true || isUntitled(photo?.title);
}

/** Whether a photo's title is missing, not text, or only spaces. */
function isUntitled(title) {
  return typeof title !== "string" || title.trim() === "";
}

/**
 * entries with each of the pull request's files over the entry with the same identity, or added.
 * A file `leftOut` says isn't in the list takes its entry out instead.
 */
function withFiles(entries, files, identity, leftOut = () => false) {
  const merged = [...entries];
  for (const { data } of files) {
    if (data) withFile(merged, data, identity, leftOut(data));
  }
  return merged;
}

/** Puts data in entries over the entry with the same identity, or adds it; takes it out when leftOut. */
function withFile(entries, data, identity, leftOut) {
  const at = entries.findIndex((entry) => entry?.[identity] === data[identity]);
  const replacement = leftOut ? [] : [data];
  if (at === -1) entries.push(...replacement);
  else entries.splice(at, 1, ...replacement);
}

/**
 * For each kind whose files keep photos off the portfolio, the photo ID an entry hides, or
 * undefined: Compare's mark files hide a photo once it's unselected (not chosen in a compare group),
 * as its `HidesPhoto` does for the pipeline's Commit (see docs/compare-groups.md).
 */
const HIDES_PHOTO = {
  compare: (entry) => (isObject(entry?.unselected) ? entry.id : undefined),
};

/** Whether value is a JSON object, not null or an array. */
function isObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** The IDs of the photos the kinds' entries hide, from each kind's entries by folder. */
function hiddenPhotos(entriesOf) {
  const hidden = new Set();
  for (const [folder, hides] of Object.entries(HIDES_PHOTO)) {
    for (const entry of entriesOf(folder)) {
      const id = hides(entry);
      if (id !== undefined) hidden.add(id);
    }
  }
  return hidden;
}

/**
 * Whether a photo is a casual photo of a place visited, shown only on its day's Trip page, so the
 * pipeline's Commit always leaves it out of ALLPHOTOS.json (see docs/trip-pages.md).
 */
function isCasual(photo) {
  return photo?.casual === true;
}

/**
 * What the kind's combined list leaves out: for photos, hidden ones (such as unselected photos),
 * casual ones, and drafts unless untitled photos are included.
 */
function leftOutOf(kind, includeUntitled, hidden) {
  if (kind.folder !== "photos") return () => false;
  return (photo) =>
    hidden.has(photo?.id) || isCasual(photo) || isLeftOutDraft(photo, includeUntitled);
}

/** Whether a photo is a draft the combined list leaves out: always, unless untitled photos are included. */
function isLeftOutDraft(photo, includeUntitled) {
  return !includeUntitled && isDraft(photo);
}

/** entries without the ones that pending changes waiting for Commit remove. */
function withoutRemoved(entries, changes, kind) {
  const removed = new Set(
    changes
      .filter((change) => change.kind === kind.folder && change.after === null && change.before)
      .map((change) => change.before[kind.identity]),
  );
  return entries.filter((entry) => !removed.has(entry?.[kind.identity]));
}

/**
 * The combined lists the files in flight go over: at the pull request's head, or the base
 * branch's when none is open but changes are waiting for Commit. Undefined with neither, since the
 * base branch's combined files may not have been rebuilt since its last merge, so the data
 * folders are better.
 */
function listsOf(combined, changes) {
  if (combined.head) return combined.head;
  return changes.length > 0 ? combined.base : undefined;
}

/** Each kind's combined list with the files in flight over it, or undefined; see `listsOf`. */
function mergedLists(combined, inFlight, changes) {
  const lists = listsOf(combined, changes);
  if (!lists) return undefined;
  const merged = (kind, leftOut) => {
    const entries = withoutRemoved(lists[kind.folder]?.data ?? [], changes, kind);
    return withFiles(entries, inFlightFiles(inFlight, kind), kind.identity, leftOut);
  };
  const others = Object.fromEntries(
    KINDS.filter((kind) => kind.folder !== "photos").map((kind) => [kind.folder, merged(kind)]),
  );
  const hidden = hiddenPhotos((folder) => others[folder] ?? []);
  const photos = KINDS.find((kind) => kind.folder === "photos");
  return { ...others, photos: merged(photos, leftOutOf(photos, combined.includeUntitled, hidden)) };
}

/** Each kind's entries from the local pipeline, or undefined when it isn't running or can't say. */
async function fromPipeline() {
  const base = await runningPipeline();
  if (!base) return undefined;
  try {
    const [combined, inFlight, status] = await Promise.all([
      pipelineJson(base, "/api/photos/combined"),
      pipelineJson(base, "/api/photos/in-flight"),
      pipelineJson(base, "/api/photos/combined/status"),
    ]);
    return mergedLists(combined, inFlight, status.changes ?? []);
  } catch (err) {
    console.warn(`Couldn't read the photo pipeline at ${base}: ${err.message}`);
    return undefined;
  }
}

/** "owner/repo" of the `origin` remote, when it's on GitHub. */
function originRepo() {
  const url = execFileSync("git", ["remote", "get-url", "origin"], { cwd: root, encoding: "utf8" });
  return url.trim().match(/github\.com[:/]([^/]+\/[^/]+?)(?:\.git)?$/)?.[1];
}

async function github(apiPath, accept = "application/vnd.github+json") {
  const headers = { Accept: accept };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetch(`https://api.github.com${apiPath}`, { headers });
  if (!res.ok) throw new Error(`GitHub answered ${res.status} for ${apiPath}`);
  return res.json();
}

/** The open photo data pull request, or undefined when there's none. */
async function openPullRequest() {
  const repo = originRepo();
  if (!repo) throw new Error("origin isn't a GitHub repository");
  const pulls = await github(`/repos/${repo}/pulls?state=open&per_page=100`);
  const pull = pulls.find((p) => p.title === PR_TITLE && p.head.repo?.full_name === repo);
  return pull && { repo, pull };
}

/** A combined file at the head of the pull request; an empty list when it isn't there yet. */
async function fromPullRequest({ repo, pull }, kind) {
  const file = `/repos/${repo}/contents/${DATA_PATH}/${kind.folder}/${kind.all}.json?ref=${pull.head.sha}`;
  const items = await github(file, "application/vnd.github.raw+json").catch(() => []);
  return { items, from: `${kind.all}.json from ${pull.html_url}` };
}

/** Every entry in the kind's data folder, sorted by file name, and how many files there were. */
async function readDataFolder(kind) {
  const dataDir = path.join(root, DATA_PATH, kind.folder);
  // TRIPPAGES.json is baked by Commit next to TRIPLINES.json, and isn't a trip line.
  const skipped = new Set([`${kind.all}.json`, `${kind.all}.local.json`, "TRIPPAGES.json"]);
  const files = (await readdir(dataDir, { withFileTypes: true }).catch(() => []))
    .filter(
      (entry) =>
        entry.isFile() &&
        entry.name.endsWith(".json") &&
        !entry.name.endsWith(".geo.json") &&
        !skipped.has(entry.name),
    )
    .map((entry) => entry.name)
    // Byte order, like `LC_ALL=C sort` in the workflow.
    .toSorted((a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b)));
  const all = await Promise.all(
    files.map(async (name) => JSON.parse(await readFile(path.join(dataDir, name), "utf8"))),
  );
  return { all, count: files.length };
}

/** The photos the data folders hide, such as Compare's unselected photos. */
async function hiddenInFolders() {
  const folders = Object.keys(HIDES_PHOTO);
  const read = await Promise.all(
    folders.map((folder) => readDataFolder(KINDS.find((kind) => kind.folder === folder))),
  );
  return hiddenPhotos((folder) => read[folders.indexOf(folder)]?.all ?? []);
}

async function fromDataFolder(kind) {
  const { all, count } = await readDataFolder(kind);
  // Without the pipeline to ask, drafts are left out, as Settings do by default.
  const hidden = kind.folder === "photos" ? await hiddenInFolders() : new Set();
  const leftOut = leftOutOf(kind, false, hidden);
  const items = all.filter((item) => !leftOut(item));
  return { items, from: `${count} file(s) in ${DATA_PATH}/${kind.folder}` };
}

/** The open pull request, or undefined when there's none or GitHub can't be reached. */
async function findPullRequest() {
  try {
    const pr = await openPullRequest();
    if (!pr) log(`No open "${PR_TITLE}" pull request.`);
    return pr;
  } catch (err) {
    console.warn(`Couldn't read the open "${PR_TITLE}" pull request: ${err.message}`);
    return undefined;
  }
}

/** Writes one kind's local combined file, unless it already has these items. */
async function writeLocal(kind, items, from) {
  const dataDir = path.join(root, DATA_PATH, kind.folder);
  const outFile = path.join(dataDir, `${kind.all}.local.json`);
  const content = `${JSON.stringify(items, null, 2)}\n`;
  const old = await readFile(outFile, "utf8").catch(() => undefined);
  const where = path.relative(process.cwd(), outFile);
  if (old === content) return log(`${where} is up to date with ${from}`);
  // Written to a temporary file and moved into place, so Vite never reads half a file.
  const tmpFile = `${outFile}.tmp`;
  await mkdir(dataDir, { recursive: true });
  await writeFile(tmpFile, content);
  await rename(tmpFile, outFile);
  log(`Wrote ${items.length} item(s) to ${where} from ${from}`);
}

/** Writes each kind from GitHub's pull request, or else the data folders. */
async function fromGitHubOrFolders() {
  const pr = await findPullRequest();
  for (const kind of KINDS) {
    const { items, from } = pr ? await fromPullRequest(pr, kind) : await fromDataFolder(kind);
    await writeLocal(kind, items, from);
  }
}

const piped = await fromPipeline();
if (piped) {
  for (const kind of KINDS) await writeLocal(kind, piped[kind.folder], "the photo pipeline");
} else if (pipelineOnly) {
  log("The photo pipeline isn't running; the local data files are left as they are.");
} else {
  await fromGitHubOrFolders();
}
