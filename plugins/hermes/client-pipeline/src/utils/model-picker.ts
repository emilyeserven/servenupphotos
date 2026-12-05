import { type ModelChoice, choiceValue, hasChoice } from "#utils/model-choice";

/**
 * The "Hermes default" option's words: a note while the list loads, then the default model's name
 * when Hermes says it.
 */
export function defaultLabel(loading: boolean, fallback: ModelChoice | undefined): string {
  if (loading) return "Reading Hermes's models…";
  return fallback?.model ? `Hermes default (${fallback.model})` : "Hermes default";
}

/** What the picker shows from Hermes's model list, as its query has it. */
interface ModelsQueryView<T extends ModelChoice> {
  data?: { models: T[]; default: ModelChoice };
  error: Error | null;
  isPending: boolean;
}

/** The picker's models, its default option's words, and why the list failed to load, if it did. */
export function pickerView<T extends ModelChoice>(query: ModelsQueryView<T>) {
  return {
    list: query.data?.models ?? [],
    label: defaultLabel(query.isPending, query.data?.default),
    problem: query.error?.message,
  };
}

/** The picker's value for the pick, or Hermes default when the list no longer has it. */
export function shownValue(list: ModelChoice[], picked: ModelChoice): string {
  return hasChoice(list, picked) ? choiceValue(picked) : "";
}
