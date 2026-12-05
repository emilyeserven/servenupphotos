// Sample answers for the Hermes plugin's routes (plugins/hermes/be-pipeline/settings.go and
// send.go): Hermes set up with a key, two Anthropic models and a local one, and a tag answer.

/** The models GET /api/hermes/models lists. */
const MODELS = [
  { provider: "anthropic", providerName: "Anthropic", model: "claude-sonnet-5-5" },
  { provider: "anthropic", providerName: "Anthropic", model: "claude-opus-5-5" },
  { provider: "custom", providerName: "Local (llama.cpp)", model: "qwen3-vl-32b" },
];

/** The sample answers for the Hermes routes, keyed "METHOD /api/path". */
export function hermesFixtures() {
  const settings = { url: "", key: { set: true, last4: "9f2c" } };
  return {
    "GET /api/hermes/settings": settings,
    "PUT /api/hermes/settings": settings,
    "POST /api/hermes/settings/test": {
      ok: true,
      message:
        "Connected to Hermes at http://host.docker.internal:8642, with the servenup-pipeline skill.",
    },
    "GET /api/hermes/models": { models: MODELS, default: MODELS[0] },
    "POST /api/hermes/send": ({ body }) => ({
      answer: JSON.stringify({ photos: [] }, null, 2),
      sessionId: "api_1733451012_a1b2c3d4",
      sessionTitle: "ServenUp · Bulk tagging · Dec 5 21:30:12",
      provider: "anthropic",
      model: body?.model || "claude-sonnet-5-5",
    }),
  };
}
