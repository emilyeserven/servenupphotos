# LLM features

**Settings → LLM features** (`/settings/llm`) is one switch that turns every LLM feature in the pipeline and its plugins on or off: the prompts to copy, the boxes that read an LLM's answer, the pages built around them and the plugins that talk to an LLM themselves. It's on by default, so nothing changes until it's turned off; a pipeline used without an LLM turns it off and sees none of them.

> **Frontend analogy:** it's a feature flag, like `useFlag("llm")`, kept in the app's own settings instead of a flag service. Each feature checks it where it draws, and the backend checks it again on every request, like a route guard on the API.

## What turns off

With the switch off:

- **Pages** that are only an LLM feature leave the sidebar, the Update Data list and the Dashboard's fix links, and opening one by its address shows "LLM features are off" with a link back to the switch: Alt Text, Prompts and Describe my style; Album Suggestions, Genre Suggestions, Bulk Places, Autogroup, the four tag tools (Bulk tagging, Tag library, Tag pruning, Tag descriptions), Localizations' fill page and Import Book.
- **Parts of other pages** are left out: the Photo page's sparkle buttons on Tags and Place, the Small Tags page's Ask an LLM card, Quality Check's pixelation prompt and its button to Bulk Places, Lightroom Albums' prompt (its exported-file import stays), Reorganize Genres' pointer to Genre Suggestions, the Photo Books page's Import Book button, the alt text field's pointer to Alt Text, and the Make contact sheets button.
- **Plugins that are an LLM feature as a whole**, such as [Hermes](../plugins/hermes/docs/README.md), turn off with the switch whatever their own switch says, and their tiles in Settings → Plugins say so.
- **The backend** answers 403 "LLM features are off. Turn them on in Settings → LLM features." to every route that is one: Alt Text's pick, preview and save, making contact sheets, and the plugins' routes added with `HandleLLM` (Album Suggestions, Genre Suggestions, Bulk Places and its `photos-by-name`, Bulk tagging, Tag pruning and the Tag library). A request that skips the page is refused too. The host's `POST /data/album-suggestions` is not one, though Import Book saves through it: it saves albums already reviewed, and [Shared Likes](../plugins/likes/docs/shared-likes.md), which uses no LLM, saves through it too.

Nothing is deleted: alt text, tags, places and albums an LLM suggested before stay, and turning the switch back on brings every feature back. The portfolio has no LLM features, so the switch is only the pipeline's.

The switch is saved in the settings file as `"llm": { "off": true }` (`internal/settings`), read with `GET /api/settings` (`llm.enabled`) and saved with `PUT /api/settings/llm` `{ "enabled": false }`. The backend reads it on every request, so it takes effect with no restart.

## Adding an LLM feature

Every new LLM feature, in the host or a plugin, follows the switch. `pnpm check llm-switch` (`scripts/checks/llm-switch.mjs`) fails on one that doesn't.

**In the Go backend:**

- A plugin adds a route that is an LLM feature (it picks photos for a prompt, reads an LLM's answer, or saves what one suggested) with `r.HandleLLM(pattern, handler)` instead of `r.HandleFunc`. It works the same and answers 403 while the switch is off.
- A plugin's background work or a route that only partly is one reads `Services.LLMEnabled()`.
- A plugin that is nothing but an LLM feature, as Hermes is, sets `NeedsLLM: true` on its `plugin.Plugin`: it's then off while the switch is, as if a plugin it `Requires` were off.
- A host route that is one is wrapped in `requireLLM(d.store, handler)` (`internal/httpapi/llm.go`).

The check follows each route's handler through the functions it calls in its own package, and fails when one reads an LLM's answer (`parseLLMAnswer`, `plugin.ParseLLMAnswer`, `plugin.AnsweredFiles`, `plugin.AnswerNames`, or a host `github` function that does) or picks photos for a prompt (`groups.Pick`, the host's `pickFirst` and `pickRelated`) without one of those.

**In the pipeline's pages:**

- `useLlmEnabled()` (`hooks/use-llm-enabled.ts`) says whether the switch is on; it's true until Settings is read.
- `<LlmPage>` (`components/llm-gate.tsx`) wraps the body of a page that is only an LLM feature, and shows the off note in its place. `<LlmOnly>` draws its children only while the switch is on, with an optional `fallback`; `<LlmOffNote>` is the note on its own.
- A sidebar page (`NavPage`), an Update Data subpage or a tag tool (`NavSection`) that is one sets `llm: true`, and the sidebar, Update Data and the Tags submenu leave it out while the switch is off (`navPageShown` and `withoutLlm` in `utils/llm.ts`).
- `PasteAnswer`, `CopyPromptButton`, `PromptCopyButton` and `ContactSheetsButton` follow the switch on their own: the answer box shows the off note, and the copy and contact sheet buttons draw nothing. A box that also takes something other than an LLM's answer, such as Lightroom Albums' exported file, passes `notOnlyLlm` to stay.

The check fails on a page (a route file, or a `*Page.tsx` / `*-page.tsx` component) that mentions an LLM without the gate or one of those pieces, and on a component that copies a prompt with the copy helpers directly.

> **Frontend analogy:** the pieces that follow the switch on their own are like design-system components that read a context, so a page built from them needs no wiring; `LlmPage` is the page-level guard for the rest.
