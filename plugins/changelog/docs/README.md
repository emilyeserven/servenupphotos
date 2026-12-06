# Changelog

The **Changelog** page (`/changelog`, in the sidebar's **Configuration** section) is the Changelog plugin (`plugins/changelog/`), on by default and switched off in Settings → Plugins. It lists what changed in the pipeline and the portfolio, newest first, grouped by the day each change landed. It's read from the commits on the base branch of the repository in Settings (the default branch when Settings names none), so it needs only the GitHub token the pipeline already has.

It was the first plugin that reads GitHub through `Services.GitHub` ([Plugin architecture](../../../docs/plugin-architecture.md)), so it's the example to copy for that.

## What each change shows

Every pull request here is squash-merged, so each commit on the base branch is one merged pull request, titled with the pull request's title and GitHub's ` (#434)` at the end. For each one the page shows:

- the title, without the ` (#434)`;
- a link to the pull request (**#434**), when the title names one;
- a link to the commit, by its short ID;
- who wrote it (their GitHub login, or the commit's author name) and the time it landed.

Above the days, `owner/name · branch` links to the branch's commits on GitHub.

## What's left out

- **Merge commits:** any commit with two parents or more, or titled like a merge (`Merge branch …`, `Merge remote-tracking branch …`, `Merge pull request …`), such as merging `main` into a branch. They say nothing about the change.
- **Photo data merges:** merged **Add photo data** pull requests change the photos, not the code, so they're hidden until **Show photo data merges** is ticked.

## Loading

The backend reads 100 commits at a time from GitHub's [list commits endpoint](https://docs.github.com/en/rest/commits/commits#list-commits) (`GET /api/changelog?page=1`). When GitHub has older ones, **Load older changes** at the bottom reads the next 100. The page keeps what it read for 5 minutes, since the branch only changes when a pull request is merged.

> **Frontend analogy:** it's a `useInfiniteQuery` over a paginated REST list. The Go backend is the `fetch` wrapper that adds the token header and trims each GitHub commit down to the few fields the page renders, like a `select` that runs on the server, so the token never reaches the browser.

## The plugin

- **Its parts:** `plugins/changelog/be-pipeline/` registers the plugin and its one route, `GET /changelog` (`changelog.go`, which reads and filters the commits, with `changelog_test.go`). `plugins/changelog/client-pipeline/` has the page (`src/routes/changelog/`, with its day cards in `-components/` and the grouping by day in `-utils/`), the query (`src/queries/changelog.ts`) and the sidebar entry (`ChangelogNavItem`, in the `sidebar.configuration` slot).
- **Reading GitHub:** a plugin can't use the backend's GitHub client, so the backend hands it `GitHub` in `plugin.Services`: `Repo` gives the repository from Settings, its base branch and the photo data pull request's title, and `Get` reads a path under the repository's API with the saved token. The host side is `RepoBranch` and `ReadRepo` in `internal/github/reporead.go`.
- **Switched off:** the sidebar entry is gone, `/changelog` shows **Page not found**, and `GET /api/changelog` answers 404.
- **Moved:** the page used to sit under **Settings** in the sidebar. A plugin can't add to another entry's submenu, so it's now its own entry in **Configuration**.

`pnpm shot` answers `/api/changelog` from the checkout's own `git log` (`scripts/fixtures/changelog.mjs`).
