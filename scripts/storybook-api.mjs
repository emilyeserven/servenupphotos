// A Vite plugin for the pipeline's Storybook (apps/client-pipeline/.storybook/main.ts) that answers
// the stories' /api requests from the same sample answers `pnpm shot` uses
// (scripts/screenshot-fixtures.mjs), so a story that loads data shows it without the Go backend.
// It only runs in `pnpm storybook`; a static Storybook build has no server, so its stories show their
// loading or error states instead.
import { defaultFixtures } from "./screenshot-fixtures.mjs";

/** The request's body read as JSON, or undefined when it has none or it isn't JSON. */
async function jsonBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return undefined;
  }
}

/** A fixture's answer for this request as { status, body, headers }. */
async function answerOf(fixture, url, req) {
  const result =
    typeof fixture === "function" ? await fixture({ url, body: await jsonBody(req) }) : fixture;
  return typeof result?.status === "number" ? result : { status: 200, body: result };
}

/** The Vite plugin: answers each `/api` request with its fixture, or a 501 naming the missing one. */
export function storybookApi() {
  return {
    name: "servenup-storybook-api",
    configureServer(server) {
      const fixtures = defaultFixtures();
      server.middlewares.use("/api", async (req, res) => {
        const url = new URL(`/api${req.url}`, "http://storybook");
        const key = `${req.method} ${url.pathname}`;
        const {
          status,
          body,
          headers = {},
        } = key in fixtures
          ? await answerOf(fixtures[key], url, req)
          : { status: 501, body: { message: `No fixture for ${key}` } };
        res.writeHead(status, { "content-type": "application/json", ...headers });
        res.end(JSON.stringify(body ?? null));
      });
    },
  };
}
