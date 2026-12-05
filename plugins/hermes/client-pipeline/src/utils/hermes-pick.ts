import { HERMES_DEFAULT, type ModelChoice } from "#utils/model-choice";

/** What a prompt is sent to: a Hermes profile (a Bot in Hermes Desktop) and a model it runs. */
export interface HermesPick extends ModelChoice {
  /** The profile's name; "" for the default profile, the one the address and API key reach. */
  profile: string;
}

/** The default profile with Hermes default's model. */
export const DEFAULT_PICK: HermesPick = { profile: "", ...HERMES_DEFAULT };

/** A pick as it was saved, which may be from before profiles could be picked. */
export function pickOf(saved: Partial<HermesPick> | undefined): HermesPick {
  return { ...DEFAULT_PICK, ...saved };
}

/**
 * The pick with another profile, back on Hermes default's model, since each profile has its own
 * providers signed in.
 */
export function withProfile(pick: HermesPick, profile: string): HermesPick {
  return pick.profile === profile ? pick : { profile, ...HERMES_DEFAULT };
}

/** The profile to show and send to: the picked one, or the default profile once it's no longer saved. */
export function shownProfile(names: string[], picked: string): string {
  return names.includes(picked) ? picked : "";
}
