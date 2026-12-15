import { mutationOptions, queryOptions } from "@tanstack/react-query";
import { post, put, requestJson } from "#queries/request";

/** All the client ever learns about a stored secret. */
export interface SecretStatus {
  set: boolean;
  last4?: string;
}

export interface SettingsResponse {
  r2: {
    accountId: string;
    accessKeyId: string;
    secretAccessKey: SecretStatus;
    bucket: string;
    publicUrl: string;
  };
  github: {
    repo: string;
    branch: string;
    folder: string;
    token: SecretStatus;
    /** Whether Commit puts untitled photos in ALLPHOTOS.json too; false keeps them as drafts. */
    includeUntitled: boolean;
  };
  /** The switch for every LLM feature (Settings → LLM features); on until it's turned off. */
  llm: {
    /** Whether the prompts, answer boxes and plugins that talk to an LLM show and work. */
    enabled: boolean;
  };
}

export type SettingsSection = keyof SettingsResponse;

/** Whether Settings has everything needed to list the bucket and show its images. */
export function r2IsSetUp(r2: SettingsResponse["r2"]): boolean {
  return [r2.accountId, r2.accessKeyId, r2.secretAccessKey.set, r2.bucket, r2.publicUrl].every(
    Boolean,
  );
}

/** Whether Settings has the GitHub repository and token the photo data needs. */
export function githubIsSetUp(settings: SettingsResponse | undefined): boolean {
  return Boolean(settings?.github.repo && settings.github.token.set);
}

/** The data folder from Settings, as the backend cleans it, defaulting to the portfolio's. */
export function dataFolder(folder: string): string {
  return folder.trim().replace(/^\/+|\/+$/g, "") || "apps/portfolio/src/data";
}

/** What to do with a stored secret on save: keep it (`undefined`), clear it (`""`), or replace it. */
export type SecretUpdate = string | undefined;

export const settingsQuery = queryOptions({
  queryKey: ["settings"],
  queryFn: () => requestJson<SettingsResponse>("/api/settings"),
});

/** The outcome of checking a section's settings against the service they connect to. */
export interface ConnectionTestResult {
  ok: boolean;
  message: string;
}

export type SettingsBody = Record<string, string | boolean | undefined>;

export function saveSettings(section: SettingsSection, body: SettingsBody) {
  return put<SettingsResponse>(`/api/settings/${section}`, body);
}

/**
 * Turns every LLM feature on or off (Settings → LLM features). The backend refuses its LLM routes
 * from the next request on, and a plugin that's only an LLM feature, such as Hermes, turns off with
 * them, so the plugin list is read again too.
 */
export const saveLlmSwitchMutation = mutationOptions({
  mutationFn: (enabled: boolean) => put<SettingsResponse>("/api/settings/llm", { enabled }),
});

/** Checks unsaved settings; a kept (`undefined`) secret is filled in from the stored one. */
export function testSettings(section: SettingsSection, body: SettingsBody) {
  return post<ConnectionTestResult>(`/api/settings/${section}/test`, body);
}
