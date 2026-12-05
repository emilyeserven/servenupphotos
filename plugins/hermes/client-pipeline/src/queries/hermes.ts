import { mutationOptions, queryOptions } from "@tanstack/react-query";
import type { HermesPick } from "#utils/hermes-pick";
import type { ModelChoice } from "#utils/model-choice";
import type { StoredProfile } from "#utils/profile-rows";
import { post, put, requestJson } from "@servenup/client-pipeline/src/queries/request";
import type {
  ConnectionTestResult,
  SecretStatus,
  SettingsBody,
} from "@servenup/client-pipeline/src/queries/settings";

/** Hermes's settings as the backend shows them: its address, and whether an API key is saved. */
interface HermesSettings {
  /** Hermes's API server address; "" uses the backend's default. */
  url: string;
  /** The API_SERVER_KEY from `~/.hermes/.env`, which never leaves the backend. */
  key: SecretStatus;
  /** The Hermes profiles (Bots) the picker offers besides the default one. */
  profiles: StoredProfile[];
}

/** Hermes's address and whether its API key is saved. */
export const hermesSettingsQuery = queryOptions({
  queryKey: ["hermes", "settings"],
  queryFn: () => requestJson<HermesSettings>("/api/hermes/settings"),
});

/** Saves the address and saves, replaces or clears the key (`key` left out keeps it). */
export function saveHermesSettings(body: SettingsBody) {
  return put<HermesSettings>("/api/hermes/settings", body);
}

/** Checks the settings the body would save by listing Hermes's skills. */
export function testHermesSettings(body: SettingsBody) {
  return post<ConnectionTestResult>("/api/hermes/settings/test", body);
}

/** Saves the Hermes profiles the picker offers, in order; a profile without `key` keeps its saved one. */
export function saveHermesProfiles(body: { profiles: { name: string; key?: string }[] }) {
  return put<HermesSettings>("/api/hermes/profiles", body);
}

/** The pipeline's skill for Hermes: its name and its whole SKILL.md. */
interface HermesSkill {
  /** The skill's name, which is also its folder's name in Hermes's skills folder. */
  name: string;
  /** The whole SKILL.md, to copy into Hermes. */
  content: string;
}

/** The pipeline's skill, which only changes with the backend. */
export const hermesSkillQuery = queryOptions({
  queryKey: ["hermes", "skill"],
  queryFn: () => requestJson<HermesSkill>("/api/hermes/skill"),
  staleTime: Infinity,
});

/** One model the picker offers, from a provider signed in on Hermes. */
export interface HermesModel extends ModelChoice {
  /** The provider as Hermes's dashboard names it, such as "Anthropic". */
  providerName: string;
}

/** The answer of `GET /api/hermes/models`. */
interface HermesModels {
  /** Every signed-in provider's models, provider by provider. */
  models: HermesModel[];
  /** The model Hermes uses when none is picked; empty fields when it doesn't say. */
  default: HermesModel;
}

/**
 * The models a Hermes profile ("" for the default one) can send a prompt to, kept for a few
 * minutes since they rarely change.
 */
export function hermesModelsQuery(profile: string) {
  const query = profile === "" ? "" : `?profile=${encodeURIComponent(profile)}`;
  return queryOptions({
    queryKey: ["hermes", "models", profile],
    queryFn: () => requestJson<HermesModels>(`/api/hermes/models${query}`),
    staleTime: 5 * 60_000,
    retry: false,
  });
}

/** The body of `POST /api/hermes/send`: the picked profile and model, where both "" leaves it to Hermes. */
interface SendBody extends HermesPick {
  /** The page sending it, such as "Bulk tagging": each page keeps its own Hermes session per profile. */
  feature: string;
  prompt: string;
  /** Starts a fresh Hermes session for the page instead of continuing its last one. */
  newSession: boolean;
}

/** Hermes's answer to one prompt. */
export interface SendResult {
  /** The reply, for the answer box. */
  answer: string;
  /** The Hermes session it was sent in, as Hermes's dashboard lists it. */
  sessionId: string;
  sessionTitle: string;
  /** What answered, which can differ from the pick when the session's model was set in Hermes. */
  provider: string;
  model: string;
}

/** Sends a prompt to the page's Hermes session and answers the reply. */
export const sendToHermesMutation = mutationOptions({
  mutationFn: (body: SendBody) => post<SendResult>("/api/hermes/send", body),
});
