import { readFileSync } from "node:fs";

// Sample answers for the Hermes plugin's routes (plugins/hermes/be-pipeline/settings.go and
// send.go, profiles.go): Hermes set up with a key and one more profile, two Anthropic models and a
// local one, and a tag answer.

/** The pipeline's skill, which GET /api/hermes/skill answers. */
const SKILL = new URL(
  "../../plugins/hermes/be-pipeline/skills/servenup-pipeline/SKILL.md",
  import.meta.url,
);

/** The models GET /api/hermes/models lists. */
const MODELS = [
  { provider: "anthropic", providerName: "Anthropic", model: "claude-sonnet-5-5" },
  { provider: "anthropic", providerName: "Anthropic", model: "claude-opus-5-5" },
  { provider: "custom", providerName: "Local (llama.cpp)", model: "qwen3-vl-32b" },
];

/** The sample answers for the Hermes routes, keyed "METHOD /api/path". */
export function hermesFixtures() {
  const settings = {
    url: "",
    key: { set: true, last4: "9f2c" },
    profiles: [{ name: "photo-editor", key: { set: true, last4: "5678" } }],
  };
  return {
    "GET /api/hermes/settings": settings,
    "PUT /api/hermes/settings": settings,
    "PUT /api/hermes/profiles": settings,
    "POST /api/hermes/settings/test": {
      ok: true,
      message:
        "Connected to Hermes at http://host.docker.internal:8642, with the servenup-pipeline skill.",
    },
    "GET /api/hermes/skill": {
      name: "servenup-pipeline",
      content: readFileSync(SKILL, "utf8"),
    },
    "GET /api/hermes/models": { models: MODELS, default: MODELS[0] },
    "POST /api/hermes/send": ({ body }) => sendAnswer(body ?? {}),
  };
}

/** The answers each page gets from Hermes: a line for the test prompt, JSON for the rest. */
const ANSWERS = {
  "Test prompt": "Hello from the ServenUp pipeline test! I'm Claude Opus 5.5.",
};

/** POST /api/hermes/send's answer to body, as the picked model, in the page's session. */
function sendAnswer({ feature = "Bulk tagging", model = "" }) {
  return {
    answer: ANSWERS[feature] ?? JSON.stringify({ photos: [] }, null, 2),
    sessionId: "api_1733451012_a1b2c3d4",
    sessionTitle: `ServenUp · ${feature} · Dec 5 21:30:12`,
    provider: "anthropic",
    model: model || "claude-opus-5-5",
  };
}
