import { useQuery } from "@tanstack/react-query";
import { settingsQuery } from "#queries/settings";

/**
 * Whether the LLM features are on (Settings → LLM features): the prompts to copy, the boxes that
 * read an LLM's answer and the plugins that talk to an LLM. Every LLM feature, the host's and each
 * plugin's, reads it here and hides itself while it's false. Until Settings is read it's true, as
 * the switch is by default, so the pages don't flicker for everyone who keeps it on.
 *
 * > Frontend analogy: it's a feature flag hook, like `useFlag("llm")`, read from the app's own
 * > settings instead of a flag service.
 */
export function useLlmEnabled(): boolean {
  const { data } = useQuery(settingsQuery);
  return data?.llm?.enabled ?? true;
}
