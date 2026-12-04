import { queryOptions } from "@tanstack/react-query";
import { post, put, requestJson } from "@servenup/client-pipeline/src/queries/request";
import type {
  ConnectionTestResult,
  SecretStatus,
  SettingsBody,
} from "@servenup/client-pipeline/src/queries/settings";

/** The plugin's settings as the backend shows them: whether an Instagram token is saved. */
interface PostToInstagramSettings {
  /** The access token the queue posts with, from the Meta App Dashboard. */
  token: SecretStatus;
}

/** The plugin's settings. */
export const postToInstagramSettingsQuery = queryOptions({
  queryKey: ["post-to-instagram", "settings"],
  queryFn: () => requestJson<PostToInstagramSettings>("/api/post-to-instagram/settings"),
});

/** Saves, replaces or clears the token (`token` left out keeps it) and answers the settings. */
export function savePostToInstagramSettings(body: SettingsBody) {
  return put<PostToInstagramSettings>("/api/post-to-instagram/settings", body);
}

/** Checks the token the body would save by asking Instagram which account it's for. */
export function testPostToInstagramSettings(body: SettingsBody) {
  return post<ConnectionTestResult>("/api/post-to-instagram/settings/test", body);
}
