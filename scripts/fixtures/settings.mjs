// Sample answers for the routes in routes_settings.go.
import { BASE_BRANCH, CDN, REPO } from "./shared.mjs";

const secret = { set: true, last4: "a1b2" };

/** The settings as `GET /api/settings` and the saves answer: everything set up. */
function settingsFixture() {
  return {
    r2: {
      accountId: "0123456789abcdef",
      accessKeyId: "fixture-access-key",
      secretAccessKey: secret,
      bucket: "servenupphotos",
      publicUrl: CDN,
    },
    github: {
      repo: REPO,
      branch: BASE_BRANCH,
      folder: "",
      token: secret,
      includeUntitled: false,
    },
    llm: { enabled: true },
  };
}

/** The sample answers for the settings routes, keyed "METHOD /api/path". */
export function settingsFixtures() {
  return {
    "GET /api/timeouts": { defaultSeconds: 30, prefixes: { "/upload": 150, "/data/colors": 300 } },
    "GET /api/settings": settingsFixture(),
    "POST /api/settings/r2/test": { ok: true, message: "Connected to bucket servenupphotos." },
    "POST /api/settings/github/test": { ok: true, message: `Connected to ${REPO}.` },
    "PUT /api/settings/r2": () => settingsFixture(),
    "PUT /api/settings/github": () => settingsFixture(),
    // The LLM features switch answers the settings with it as the body asks.
    "PUT /api/settings/llm": ({ body }) => ({
      ...settingsFixture(),
      llm: { enabled: body?.enabled !== false },
    }),
  };
}
