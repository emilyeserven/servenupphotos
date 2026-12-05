/** A model picked to answer a prompt: Hermes's provider slug and the model's ID. */
export interface ModelChoice {
  /** Hermes's slug for the provider, such as "anthropic"; "" for Hermes default. */
  provider: string;
  /** The model's ID, such as "claude-sonnet-5-5"; "" for Hermes default. */
  model: string;
}

/** Hermes default: no model picked, so Hermes uses its own (or the session's `/model`). */
export const HERMES_DEFAULT: ModelChoice = { provider: "", model: "" };

/** The picker's value for a choice, as a `<select>` option keeps it. */
export function choiceValue(choice: ModelChoice): string {
  return choice.model === "" ? "" : `${choice.provider}\n${choice.model}`;
}

/** The choice a picker's value stands for. */
export function choiceFromValue(value: string): ModelChoice {
  const at = value.indexOf("\n");
  if (at < 0) return HERMES_DEFAULT;
  return { provider: value.slice(0, at), model: value.slice(at + 1) };
}

/** Whether the list has the choice, so a model since removed from Hermes falls back to default. */
export function hasChoice(list: ModelChoice[], choice: ModelChoice): boolean {
  return list.some((m) => m.provider === choice.provider && m.model === choice.model);
}

/** Groups the models by provider, keeping the list's order, for the picker's option groups. */
export function byProvider<T extends ModelChoice & { providerName: string }>(
  list: T[],
): { name: string; models: T[] }[] {
  const groups = new Map<string, { name: string; models: T[] }>();
  for (const m of list) {
    const group = groups.get(m.provider) ?? { name: m.providerName, models: [] };
    group.models.push(m);
    groups.set(m.provider, group);
  }
  return [...groups.values()];
}

/** Whether a different model answered than the one picked, as when the session's model is set in Hermes. */
export function answeredByAnother(picked: ModelChoice, answered: ModelChoice): boolean {
  return picked.model !== "" && answered.model !== "" && answered.model !== picked.model;
}
