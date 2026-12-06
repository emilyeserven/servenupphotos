# Prompts

`/prompts`, **Prompts** under **Publish** in the sidebar, lists the pipeline's pages that copy a prompt about your photos as a whole, each as a card linking to it; the sidebar lists them in its submenu too. Today that's [Describe my style](describe-style.md) (`/prompts/describe-style`).

The page is `apps/client-pipeline/src/routes/prompts.index.tsx`, whose `PROMPT_PAGES` lists the cards. A new prompt page goes under `/prompts/` (a `prompts.<page>.tsx` route), with an entry in `PROMPT_PAGES` and in the Prompts item's `children` in `components/sidebar/nav-groups.ts`.

The page and its subpages are LLM features, hidden while **Settings → LLM features** is off ([LLM features](llm-features.md)); a new one sets `llm: true` on its sidebar entry and wraps its body in `<LlmPage>`.

The prompts about one thing, such as Bulk tagging or Album Suggestions, stay on their own pages ([Copy prompts](copy-prompts.md)).
