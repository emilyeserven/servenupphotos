# Hermes

The Hermes plugin (`plugins/hermes`) sends the pipeline's LLM prompts to [Hermes Agent](https://hermes-agent.nousresearch.com/docs/) running on your machine, and puts its reply in the page's answer box, instead of copying the prompt into a chat and pasting the answer back. It's off until it's switched on in Settings → Plugins, and off while **Settings → LLM features** is off, whatever its own switch says (`NeedsLLM`, [LLM features](../../../docs/llm-features.md)).

## Where it shows

**Send to Hermes** sits above the answer box on the pages that hand their prompt to the box (`PasteAnswer`'s `send`, through the `paste-answer.send` slot): Bulk tagging, Alt text, Album suggestions, Genre suggestions, Bulk places, Quality check's license plates and faces check, Tag library (and its Small tags page's Ask an LLM card), Tag pruning and Tag descriptions (whether it's describing, rewriting or judging). The other prompt pages still copy and paste; giving one Send to Hermes is a matter of passing its prompt to its `PasteAnswer`, as those do. With the plugin off, every page keeps its copy button and answer box as they were.

Beside the button:

- **Profile**: shown once a profile is saved in Settings → Hermes (see [Profiles](#profiles)). The default profile, or one of the saved ones.
- **Model**: Hermes default, or any model of a provider signed in on Hermes, grouped by provider. The list is Hermes's own model picker's (`GET /api/model/options`), so a model added in Hermes shows up here with nothing to change in the pipeline. Each profile has its own providers signed in, so the list is the picked profile's (`GET /api/hermes/models?profile=…`), and changing the profile goes back to Hermes default. The pick is remembered per page in this browser (`src/stores/model-picks.ts`).
- **New session**: starts a fresh Hermes session for the page with the next send.

The reply lands in the answer box, and **Review** works on it as on a pasted answer. A line under the button says which model answered and in which session.

## Profiles

A [Hermes profile](https://github.com/NousResearch/hermes-agent/blob/main/website/docs/user-guide/profiles.md#profiles-agents-and-bots) is a separate Hermes home under `~/.hermes/profiles/<name>/`, with its own config, model, memory, skills, keys and sessions. A Bot in Hermes Desktop's [Bot Mode](https://github.com/NousResearch/hermes-agent/blob/main/website/docs/user-guide/bot-mode.md) _is_ a profile, shown in its roster with an avatar, so the picker sends to a Bot by its profile name.

Hermes's API has no list of profiles, so **Settings → Hermes → Profiles** (`src/components/ProfilesCard.tsx`) keeps the ones to offer, each with its own key. Hermes serves a profile at `/p/<name>/` on the same address only when `gateway.multiplex_profiles: true` is in `~/.hermes/config.yaml`, and only with that profile's own `API_SERVER_KEY` (from `~/.hermes/profiles/<name>/.env`); it refuses the default profile's key there. The backend (`profiles.go`) adds the prefix and the key for the picked profile, and keeps each profile's sessions apart.

> **Frontend analogy:** a profile is like a separate browser profile, with its own cookies, extensions and history; a Bot is that profile pinned to the dock with an icon. `/p/<name>/` is like a route prefix that mounts the same app once per tenant.

## Sessions

Each page keeps one Hermes session per profile, started the first time it sends and titled like "ServenUp · Bulk tagging · Dec 5 21:30:12", so it's easy to find in Hermes's dashboard, where its history, model and memory can be managed. Later sends from the page continue it, until **New session** starts another. When Hermes no longer has the session (it was deleted there), the next send starts a new one on its own. The backend keeps each page's session in the plugin's settings.

A session's model set in Hermes with `/model` wins over the picker. When the model that answered isn't the one picked, the line under the button says so; **New session** starts a session that uses the pick.

> **Frontend analogy:** a Hermes session is like a chat thread in a chat app: the page posts into its thread, Hermes remembers what was said earlier in it, and "New session" opens a new thread.

## How a send works

The browser never talks to Hermes. `POST /api/hermes/send` goes to the pipeline's Go backend (`plugins/hermes/be-pipeline/send.go`), which adds the API key and calls Hermes's Sessions API: `POST /api/sessions` to start a session, then `POST /api/sessions/{id}/chat` with the prompt, the picked `provider` and `model`, and a `system_message` asking for the JSON alone, with no code fence ([API server docs](https://hermes-agent.nousresearch.com/docs/user-guide/features/api-server)). Hermes runs a full agent turn with its tools, so it can open the photo links, and answers once it's done. The BFF waits up to 15 minutes for it (`Timeouts` in `plugin.go`).

> **Frontend analogy:** it's the BFF pattern. The page calls its own backend, which holds the secret and calls the real service, so the key never reaches the browser and Hermes needs no CORS setting.

## The pipeline's skill

`plugins/hermes/be-pipeline/skills/servenup-pipeline/SKILL.md` is a [Hermes skill](https://hermes-agent.nousresearch.com/docs/user-guide/features/skills) with what every pipeline prompt needs: answer with the JSON alone, name photos exactly, look at every linked photo (and contact sheets first), and reuse the listed tags, albums and genres. Its Tag tools section covers the prompts about the tag library rather than a few photos: name tags by their IDs, list every tag asked about once, and, when judging descriptions, call one good unless it breaks the prompt's rules. Hermes loads its full text only when a prompt calls for it. A skill can't be sent with a request, so the prompts still carry each request's own data (the photos, their links and your lists); the skill carries the instructions that don't change.

The easiest way in is **Settings → Hermes → The pipeline's skill** (`src/components/SkillCard.tsx`, from `GET /hermes/skill`, which the backend builds the file into with `go:embed`). It shows the file with two copy buttons:

- **Copy as message**: a chat message asking Hermes to save the skill with its `skill_manage` tool. Paste it into a chat with the profile or Bot that answers the prompts. It works for any profile without touching its folders.
- **Copy**: the SKILL.md alone, to save as `~/.hermes/skills/servenup-pipeline/SKILL.md`, or as `~/.hermes/profiles/<name>/skills/servenup-pipeline/SKILL.md` for another profile.

A copied skill stays as it was when copied, so copy it again after the file changes. To keep Hermes on the repo's copy instead, add the folder to Hermes's `~/.hermes/config.yaml`:

```yaml
skills:
  external_dirs:
    - /path/to/servenupphotos/plugins/hermes/be-pipeline/skills
```

Hermes can edit skills in a folder it may write to, so point it at a read-only copy if the clone should stay untouched. Test connection says whether Hermes has the skill.

## Settings

**Settings → Hermes** (`src/components/HermesSettings.tsx`) has Hermes's **Address** and **API key**, with Save and **Test connection**, which lists Hermes's skills (`GET /v1/skills`). Under it are the [Profiles](#profiles) and **Test prompt** (`src/components/TestPromptCard.tsx`), which sends a one-line prompt to the picked profile and model with the saved settings and shows the reply and which model answered. It's sent like any page's prompt, in a "ServenUp · Test prompt" session.

- The key is `API_SERVER_KEY` from `~/.hermes/.env`, which also needs `API_SERVER_ENABLED=true`; then run `hermes gateway`. Like the other secrets in Settings, it's write-only: the page only learns whether one is saved and its last four characters.
- An empty address uses `HERMES_URL`, which `docker-compose.yml` sets to `http://host.docker.internal:8642`, or `http://127.0.0.1:8642` without Docker (`pnpm dev:pipeline`). The compose files map `host.docker.internal` to the machine running Docker (`extra_hosts`), so this works on Linux and a Raspberry Pi too. Hermes listens only on 127.0.0.1 by default, which a container can't reach on Linux: set `API_SERVER_HOST=0.0.0.0` in `~/.hermes/.env` there, and keep the key secret, since anything on the network can then reach Hermes.

The backend's routes are `GET` and `PUT /hermes/settings`, `POST /hermes/settings/test`, `PUT /hermes/profiles`, `GET /hermes/skill`, `GET /hermes/models` and `POST /hermes/send`. Their fixtures are `scripts/fixtures/hermes.mjs`.
