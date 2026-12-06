// Sample answers for the Changelog plugin's route (plugins/changelog/be-pipeline).
import { execFileSync } from "node:child_process";
import { BASE_BRANCH, REPO, root } from "./shared.mjs";

/** A page of the Changelog from this checkout's own last 40 commits, as GitHub would list them. */
function changelogFixture() {
  let log = "";
  try {
    log = execFileSync("git", ["log", "-40", "--no-merges", "--format=%H%x1f%an%x1f%cI%x1f%s"], {
      cwd: root,
      encoding: "utf8",
    });
  } catch {
    // No git history, such as in an exported copy: show an empty Changelog.
  }
  const entries = log.split("\n").filter(Boolean).map(changelogEntry);
  return { repo: REPO, branch: BASE_BRANCH, entries, nextPage: entries.length === 40 ? 2 : 0 };
}

/** One `git log` line (sha, author, date and subject, split by \x1f) as a Changelog entry. */
function changelogEntry(line) {
  const [sha, author, date, subject] = line.split("\x1f");
  const match = /\s*\(#(\d+)\)$/.exec(subject);
  const title = match ? subject.slice(0, match.index) : subject;
  const pr = match
    ? {
        pullRequest: Number(match[1]),
        pullRequestUrl: `https://github.com/${REPO}/pull/${match[1]}`,
      }
    : {};
  return {
    sha,
    title,
    ...pr,
    commitUrl: `https://github.com/${REPO}/commit/${sha}`,
    author,
    date,
    photoData: title === "Add photo data",
  };
}

/** The sample answers for the Changelog plugin's route, keyed "METHOD /api/path". */
export function changelogFixtures() {
  return {
    "GET /api/changelog": changelogFixture(),
  };
}
