# servenupphotos

A photography portfolio and the admin tool that feeds it photos. The portfolio is a static site on GitHub Pages; the admin tool (the **pipeline**) runs on your own computer or a Raspberry Pi, puts photos in Cloudflare R2 and commits their data to this repository. There is no server to deploy or pay for.

- [What you need](#what-you-need)
- [How it works](#how-it-works)
- [Quick start](#quick-start)
- [Changing the app](#changing-the-app), including [plugins](#plugins): switching off, deleting and adding
- [Development](#development), [Checks](#checks-same-as-ci) and [Deploying](#deploying)

## What you need

Accounts:

- **A GitHub account**, with your own copy of this repository. The portfolio is published with GitHub Pages and the photo data is committed to the repository. Pages from a private repository needs a paid GitHub plan ([GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/about-github-pages)), so a free account needs the repository public.
- **A Cloudflare account** with R2 turned on, which keeps the photo files themselves. R2 has a free tier and no egress (download bandwidth) fees ([R2 pricing](https://developers.cloudflare.com/r2/pricing/)).
- **A domain on Cloudflare for the images** (greatly recommended), such as `cdn.example.com`, so photos load from a cached CDN address instead of the rate-limited `r2.dev` one ([why](#6-connect-cloudflare-r2)).

On the computer that runs the pipeline:

- **Docker** with the Compose plugin: [Docker Desktop](https://docs.docker.com/desktop/) on macOS and Windows, or Docker Engine on Linux and a Raspberry Pi. The pipeline runs in Docker, so nothing else is needed just to use it. On Windows, set it up inside WSL 2 as [Windows setup](docs/windows-setup.md) describes.
- **Git**, to clone the repository.

Only for changing the code (see [Development](#development)):

- Node 22 (`.nvmrc`) and pnpm 10 (`corepack enable`)
- Go (the version in `apps/be-pipeline/go.mod`)
- [ExifTool](https://exiftool.org/install.html), only for `pnpm dev:pipeline` outside Docker (`brew install exiftool`, or `apt install libimage-exiftool-perl`); the Docker images include it. Without it the backend still starts, and `POST /exif` returns color data with `"exif": null`.
- [golangci-lint](https://golangci-lint.run/welcome/install/) v2, for linting the Go code

## How it works

The repository holds two apps that never talk to each other directly. They share two things: the photo files in R2 and the photo data (JSON) in this repository.

```
            your computer or a Raspberry Pi                          the internet
 ┌─────────────────────────────────────────────────┐
 │ pipeline (admin tool, docker compose)           │   upload photos   ┌──────────────────────┐
 │                                                 │ ────────────────► │ Cloudflare R2 bucket │ ◄── visitors' browsers
 │ browser ──► bff-pipeline ──► be-pipeline (Go)   │                   │ (photos + versions)  │     load images from it
 │            (Fastify :8080)   (:8081, internal)  │                   └──────────────────────┘
 │              └─ serves the client-pipeline UI   │   Commit          ┌──────────────────────┐
 │                                                 │ ────────────────► │ GitHub: "Add photo   │
 └─────────────────────────────────────────────────┘                   │ data" pull request   │
                                                                       └──────────┬───────────┘
                                                                        you merge │
                                                                                  ▼
                                                     ┌────────────────────────────────────────┐
                                                     │ main ─► Deploy portfolio workflow ─►   │
                                                     │ GitHub Pages (static portfolio)        │
                                                     └────────────────────────────────────────┘
```

| App | Path | Stack | Runs on |
| --- | --- | --- | --- |
| **portfolio** | `apps/portfolio` | React, TanStack Router + Query, shadcn/ui, Vite | GitHub Pages (static) |
| **client-pipeline** | `apps/client-pipeline` | React, TanStack Router + Query, shadcn/ui, Vite | Served by `bff-pipeline` |
| **bff-pipeline** | `apps/bff-pipeline` | Fastify (TypeScript) | Your computer or a Raspberry Pi |
| **be-pipeline** | `apps/be-pipeline` | Go (stdlib `net/http`) | Your computer or a Raspberry Pi |

The three `*-pipeline` apps run together as one tool: the browser talks only to the BFF, and the BFF passes `/api/*` on to the Go backend. Features beyond the core live in `plugins/` (see [Plugins](#plugins)), and code both apps use lives in `shared/`.

### Photos: Cloudflare R2

When you add a photo in the pipeline (**Images › Photo**), the Go backend reads its EXIF and colors, then **Upload to R2** puts the original JPEG in your R2 bucket along with resized WEBP versions (2500 px down to a 40 px blur placeholder) and a 500 × 500 Square Thumbnail. The portfolio never holds image files: each photo's JSON stores the public URLs of those versions, and visitors' browsers load them straight from R2's public URL (a custom domain on the bucket, such as `cdn.servenupphotos.net`). Details: [Saving photo data to GitHub](docs/saving-to-github.md), [Manage sizes](docs/manage-sizes.md), [R2 errors](docs/r2-errors.md).

> **Frontend analogy:** R2 is the image CDN, like putting your images on Cloudinary or an S3 bucket instead of in `public/`. The JSON keeps only the URLs, the way a CMS response gives you `src` and `srcset` strings rather than the bytes.

### Photo data: GitHub as the database

Every photo, album, tag and place is one JSON file in `apps/portfolio/src/data/` ([Data model](docs/data-model.md)). The pipeline never writes those files on your disk and never pushes to `main`:

1. Saving anything in the pipeline (a photo, an album, a tag) keeps the file in the app as a **change waiting for Commit**, stored next to the pipeline's settings, so it survives a restart ([Changes waiting for Commit](docs/pending-changes.md)).
2. **Commit** sends every waiting file to GitHub as one commit on a `photo-data/<date>-<time>` branch, with the combined lists (`photos/ALLPHOTOS.json` and the others) rebuilt from them, and opens an **Add photo data** pull request. Later Commits add to that same pull request until it's merged.
3. You review and merge the pull request on GitHub.
4. The merge to `main` runs the **Deploy portfolio** workflow (`.github/workflows/deploy-portfolio.yml`), which builds the portfolio with the new data baked in and publishes it to GitHub Pages.

While it runs, the pipeline reads the photo data from GitHub (the open pull request, or your branch when none is open) with the waiting changes laid over it, and keeps a local copy so it can still be browsed offline ([Offline mode](docs/offline-mode.md)).

> **Frontend analogy:** the pipeline works like a headless CMS whose content store is a Git repository: editing a post opens a pull request, and merging it triggers a static rebuild, like a Netlify or Vercel build hook firing on a content change.

### Why there's no deployed backend

The public site is fully static: `vite build` imports the committed JSON at build time, so the photo list is part of the bundle, and images come from R2's CDN. Nothing a visitor does needs a server. The only parts that need a server are the ones that write (reading EXIF, resizing images, uploading to R2, committing to GitHub), and only you use those, so the pipeline runs on your own machine and holds your R2 and GitHub keys there. When it's off, the portfolio keeps working.

> **Frontend analogy:** the portfolio is a static site generator's output; the pipeline is the local admin panel you run only when you're adding content, like running a CMS on `localhost` and deploying only the built pages.

## Quick start

These steps set up your own copy from scratch: a portfolio with none of this repository's photos, and a pipeline on your computer.

### 1. Make your copy of the repository

Fork this repository on GitHub, or create an empty repository and push a clone to it, then clone your copy:

```sh
git clone https://github.com/<you>/<your-repo>.git
cd <your-repo>
```

### 2. Start with empty photo data

The committed data in `apps/portfolio/src/data/` is this site's own photos. Replace it with empty lists (each kind's combined file has to exist, even when it's empty, for the portfolio to build):

```sh
find apps/portfolio/src/data -mindepth 2 -name '*.json' -delete
node -e '
const fs = require("fs");
const dir = "apps/portfolio/src/data";
for (const { folder, all } of require("./scripts/data-kinds.json")) {
  fs.mkdirSync(`${dir}/${folder}`, { recursive: true });
  fs.writeFileSync(`${dir}/${folder}/${all}`, "[]\n");
}
fs.writeFileSync(`${dir}/trips-lines/TRIPPAGES.json`, "[]\n");
fs.writeFileSync(`${dir}/trips-lines/TRIPLINES.geo.json`, `{ "type": "FeatureCollection", "features": [] }\n`);
'
git add -A && git commit -m "Start with empty photo data" && git push
```

`scripts/data-kinds.json` lists every kind of data file, and `apps/portfolio/src/data/package.json` stays. If you've deleted the Trips plugin, leave out the two `trips-lines` lines. A few unit tests read the committed genre and caption data, so `pnpm test` names them if you run it now; fix or delete those tests.

### 3. Choose your plugins (optional)

Most of what the site and the pipeline do is a plugin, each a folder in `plugins/`. Leave them all for now and switch off the ones you don't want later in the pipeline's Settings, or delete their folders now. See [Plugins](#plugins).

Not using an LLM? **Settings › LLM features** turns off every prompt, answer box and LLM page in the pipeline and its plugins (Alt Text, Bulk tagging, Album Suggestions, Hermes and the rest) with one switch, and the backend refuses their routes too. It's on by default ([LLM features](docs/llm-features.md)).

### 4. Set your site's name and domain

These name this site and need your own values:

- The name shown on the site and in the browser tab: once the pipeline runs, set **Site name** in **Settings → Appearance** ([Appearance](plugins/appearance/docs/README.md#the-homepage)). Until then the site says "Serven Up Photos" (`apps/portfolio/src/utils/site-look.ts` and the `<title>` in `apps/portfolio/index.html`)
- `apps/portfolio/photo-previews.ts`: `SITE_URL` and `SITE_NAME`, used in link previews
- `apps/client-pipeline/src/utils/quick-edit.ts` (`PORTFOLIO_ORIGIN`) and `apps/client-pipeline/src/utils/chrome-extension.ts` (`PORTFOLIO_HOSTS`): the portfolio's address, for the pipeline's Quick Edit and [Chrome extension](docs/chrome-extension.md)

`grep -rn "servenupphotos.net" apps plugins shared --include=*.ts --include=*.tsx` finds the rest.

### 5. Start the pipeline

```sh
cp .env.example .env        # optional: change PIPELINE_PORT if something else uses 8080
docker compose up -d --build
```

Open <http://localhost:8080>. The first build takes a few minutes. For a Raspberry Pi or Coolify instead, see [Deploying](#pipeline--local-machine-or-raspberry-pi).

`.env` only holds ports and optional map keys; the R2 and GitHub keys go in the pipeline's Settings page (steps 6 and 7), which saves them on the `pipeline-data` Docker volume, never in the repository ([Settings](docs/settings.md)).

### 6. Connect Cloudflare R2

In the [Cloudflare dashboard](https://dash.cloudflare.com/?to=/:account/r2/overview):

1. Create an R2 bucket for the photos.
2. Make it public by connecting a custom domain to it, such as `cdn.example.com`, in the bucket's settings. The domain has to be on Cloudflare ([Public buckets](https://developers.cloudflare.com/r2/buckets/public-buckets/)).

   > **A custom CDN domain is greatly recommended.** The bucket's `r2.dev` address is meant for testing: Cloudflare rate-limits it (requests over its limit get `429` errors, and a page like the Grid loads many images at once) and doesn't cache it, while a custom domain gets Cloudflare's cache and features such as WAF rules ([R2 limits](https://developers.cloudflare.com/r2/platform/limits/)). It also matters later: every photo's JSON stores its image URLs in full, so moving from `r2.dev` to a domain afterwards means rewriting them all with **Update Data › Image base URL** ([Photo file changes](docs/update-data/photo-files.md)). Start with the domain and that's never needed.
   >
   > **Frontend analogy:** `r2.dev` is like a Vercel preview URL: fine for checking a build, but not the address you hand out. The custom domain is your production domain, with the CDN in front of it.

3. Under **Manage API tokens**, create a token with **Object Read & Write** for that bucket only ([R2 API tokens](https://developers.cloudflare.com/r2/api/tokens/)). Cloudflare shows its secret access key only once.

In the pipeline, open **Settings › Connections** and fill in the **Cloudflare R2** card:

| Field             | Where it comes from                                                        |
| ----------------- | -------------------------------------------------------------------------- |
| Account ID        | Your Cloudflare account ID, shown on the R2 overview page                  |
| Access key ID     | From the token you created                                                 |
| Secret access key | From the token you created (write-only: the pipeline never shows it again) |
| Bucket            | The bucket's name                                                          |
| Public URL        | The bucket's custom domain, such as `https://cdn.example.com`              |

### 7. Connect GitHub

Create a [fine-grained personal access token](https://github.com/settings/personal-access-tokens/new) for only your copy of the repository, with **Contents: Read and write** and **Pull requests: Read and write** (GitHub adds **Metadata: Read-only** on its own). The GitHub card's **Create a token** link opens GitHub's form already filled in.

In **Settings › Connections**, fill in the **GitHub** card:

| Field                 | Value                                           |
| --------------------- | ----------------------------------------------- |
| Repository            | `<you>/<your-repo>`                             |
| Branch                | `main`, the branch the pull requests merge into |
| Data folder           | `apps/portfolio/src/data`                       |
| Personal access token | The token you created (write-only)              |

### 8. Check the connections

**Settings › Status** (`/settings/status`) should show the BFF, the backend, R2 and GitHub all as `ok`.

### 9. Turn on GitHub Pages

In your repository on GitHub, open **Settings → Pages → Build and deployment** and set **Source** to **GitHub Actions**. For a custom domain, set it under **Settings → Pages → Custom domain** (Actions deploys ignore a `CNAME` file) and turn on **Enforce HTTPS** once the certificate is issued ([custom domains](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site)). The site is built for the domain root (`base: "/"` in `apps/portfolio/vite.config.ts`), so a project address like `<you>.github.io/<your-repo>/` needs that `base` changed.

Then run the **Deploy portfolio** workflow once from the **Actions** tab, or push to `main`. The optional `CARTO_KEY` repository secret gives the map link previews a basemap.

### 10. Add your first photo

1. In the pipeline, open **Images › Photo** (`/exif`), choose a JPEG and give it a title. A photo without a title is a [draft](docs/drafts.md): it's saved, but the portfolio doesn't show it.
2. Press **Upload & save**, which uploads it to R2 and saves its JSON as a change waiting for Commit. [Bulk upload](docs/bulk-upload.md) does many photos at once.
3. Press **Commit** (top right, or on **Photos in Flight**). It opens an **Add photo data** pull request in your repository.
4. Merge the pull request. The **Deploy portfolio** workflow publishes the site with the photo a minute or two later.

## Changing the app

[`CLAUDE.md`](CLAUDE.md) has a map of where things are, and `.claude/rules/` the conventions; both are written for Claude Code but read fine as a contributor's guide. Each feature's behavior is in `docs/<feature>.md`, and each plugin's in `plugins/<id>/docs/README.md`, each starting with a sentence saying what it covers. The `.claude/skills/` folder holds step-by-step recipes for common changes, such as adding a photo field (`add-photo-field`), a pipeline API route (`add-pipeline-endpoint`) or a plugin (`add-plugin`).

Run the app while you change it with `pnpm dev` (see [Development](#development)), and run `pnpm check` before pushing (see [Checks](#checks-same-as-ci)).

### Plugins

Everything beyond the core (adding, saving and committing photos, the Gallery, Settings, and the portfolio's shell, home page and photo viewer) is a plugin in `plugins/<id>/`: Albums, Tags, the portfolio's Grid, Timeline and Map views, Trips, Photo Books, Instagram and more. `ls plugins` lists them, and the first sentence of each `plugins/<id>/docs/README.md` says what it does. A plugin has a part for each app it adds to (`be-pipeline`, `client-pipeline`, `portfolio`, `shared`), and nothing outside the plugin names it except generated files. How plugins load, and what they can add to, is in [Plugin architecture](docs/plugin-architecture.md).

> **Frontend analogy:** a plugin is a feature folder whose routes, menu entries and API handlers are picked up from a generated manifest, like file-based routing: add the folder and it's in the app, delete it and it's gone.

Some plugins need others, and are off while one they need is off or deleted (each Go part's `Requires`):

- Maps and Localizations need Places
- Trips needs Maps
- Album Layouts, Smart Albums and Site Spotlight need Albums
- Post Directly to Instagram needs Instagram

#### Switching a plugin off

**Settings › Plugins** in the pipeline has a switch for each plugin. Switching one off takes effect in the pipeline at once, with no restart, and saves `plugins/<id>.json` as a change waiting for Commit; once that's merged, the portfolio's next build leaves the plugin out entirely. Its data files stay in the repository, unused, so switching it back on brings everything back. This is the easy way to try a slimmer site ([Plugin architecture › The portfolio](docs/plugin-architecture.md#the-portfolio)). For a pipeline without an LLM, **Settings › LLM features** switches off every plugin's LLM parts at once instead ([LLM features](docs/llm-features.md)).

#### Deleting a plugin

Any plugin's folder can be deleted, and the portfolio, the pipeline and the Go backend still build ([Deleting a plugin](docs/plugin-removal.md)). Delete the plugins that need it too (see the list above). For a plugin `<id>`:

```sh
rm -rf plugins/<id>
sed -i.bak '\#\./plugins/<id>/be-pipeline#d' go.work && rm go.work.bak   # its Go module's line
pnpm plugins:gen      # rewrites the generated plugin lists and package.json dependencies
pnpm install          # updates pnpm-lock.yaml for the removed packages
pnpm build && (cd apps/be-pipeline && go build ./...)
```

Then run `pnpm check`. It can still fail on things the plugin used to use, which you then delete too:

- `doc-links`: a doc linking to the plugin's docs. Remove the link.
- `fallow`: host code only the plugin used, listed as unused files or exports. `npx fallow fix --dry-run` shows what it would remove.

You can also take the plugin's entries (`"plugin": "<id>"`) out of `scripts/data-kinds.json` and delete its data folders in `apps/portfolio/src/data/`. Commit everything, `pnpm-lock.yaml` included, so the deploy's `pnpm install --frozen-lockfile` works.

Two things keep deleting safe:

- `pnpm check:without-plugins [<id>…]` deletes each plugin's folder in turn (or only the ones named), regenerates the lists, builds both apps, typechecks and vets the Go code, then puts the folder back. It needs a working tree without changes and takes about 45 seconds a plugin.
- The **Plugin removal** workflow (`.github/workflows/plugin-removal.yml`) runs the same after every merge to `main`, and from the Actions tab with plugin IDs to try.

#### Adding a plugin

Follow the `add-plugin` skill (`.claude/skills/add-plugin/SKILL.md`): it walks through the plugin's parts, pages, slots, settings, generated lists, screenshot fixtures, docs and checks in order. [Plugin architecture](docs/plugin-architecture.md) explains how plugins load, and the generated [Reference docs](docs/reference-docs.md) (`pnpm docs:gen`) list every slot, manifest field and Go plugin field a plugin can fill.

## Development

```sh
pnpm install

pnpm dev             # everything: portfolio on the host + the pipeline in Docker, all hot-reloading
pnpm dev:portfolio   # just the portfolio: http://localhost:5173/
pnpm dev:docker      # just the pipeline in Docker: http://localhost:5174
pnpm photos:local    # refresh the portfolio's local photo, place and localization data (docs/local-photo-data.md)
pnpm dev:pipeline    # the pipeline without Docker: Go :8081 + Fastify :8080 + Vite :5173 (proxies /api → :8080)
pnpm test            # unit tests (node --test)
pnpm shot pipeline /gallery   # screenshot a page with sample data, no backend needed (see below)
```

`pnpm dev` opens:

| URL                      | What                                        |
| ------------------------ | ------------------------------------------- |
| <http://localhost:5173/> | portfolio (Vite on the host)                |
| <http://localhost:5174>  | pipeline UI (`PIPELINE_DEV_PORT` in `.env`) |

Before it starts, `pnpm photos:local` copies the photo data the running pipeline has, waiting changes included, into git-ignored `*.local.json` files, so the local portfolio shows photos before their pull request merges. While the portfolio's dev server runs, it asks the pipeline again on a page load (at most every 10 seconds), so a save in the pipeline shows after a reload. It looks for the pipeline at `http://localhost:8080` (Docker) and then `http://localhost:5174` (`pnpm dev:docker`), or at `PIPELINE_URL`; with no pipeline running it falls back to the open pull request on GitHub, then the committed files. Only the dev server does this: the deployed portfolio shows what's merged to `main` ([Portfolio with your own photo data](docs/local-photo-data.md)).

### Pipeline in Docker with hot reload

`pnpm dev:docker` runs `docker-compose.dev.yml`, which starts each pipeline app's dev server in its own container and uses [Compose Watch](https://docs.docker.com/compose/how-tos/file-watch/) (Docker Compose 2.22 or newer) to copy your edits into them as you save:

| App               | On save                                                |
| ----------------- | ------------------------------------------------------ |
| `client-pipeline` | Vite hot module reload in the browser                  |
| `bff-pipeline`    | `tsx watch` restarts Fastify                           |
| `be-pipeline`     | container restarts and `go run` recompiles the backend |

Changing a `package.json`, `pnpm-lock.yaml`, `go.mod` or `vite.config.ts` rebuilds the affected image automatically. Stop with <kbd>Ctrl</kbd>+<kbd>C</kbd>; `docker compose -f docker-compose.dev.yml down` removes the containers.

> **Frontend analogy:** Compose Watch is like the file watcher behind Vite's HMR, but one level up: it watches your files on the host and syncs them into the container, where the app's own dev server takes it from there.

### Screenshots

`pnpm shot <portfolio|pipeline> <path>` starts the app's Vite dev server, opens the page in headless Chromium and saves a PNG in `screenshots/` (git-ignored). The pipeline's `/api` requests are answered from sample data in `scripts/screenshot-fixtures.mjs`, built from the committed portfolio data plus one open **Add photo data** pull request, so no Go backend, R2 or GitHub is needed. Photos on the R2 CDN are drawn as placeholders and the map gets a plain background. Options are listed at the top of `scripts/screenshot.mjs`: `--mobile`, `--dark`, `--full`, `--out <dir>`, `--fixtures <file>` to change an answer, `--script <file>` to click around and take several, and `--live` to use the real BFF instead.

> **Frontend analogy:** it's Storybook for whole pages: the real components, fed canned API responses, so a page can be shown in any state without the services behind it.

## Checks (same as CI)

```sh
pnpm lint        # oxlint
pnpm fmt:check   # oxfmt --check   (pnpm fmt to write)
pnpm typecheck   # tsc --noEmit in each TS app
pnpm fallow      # dead code, duplication, complexity
pnpm check       # all of the above, plus every check in scripts/checks/

cd apps/be-pipeline && golangci-lint run && go test ./...   # golangci-lint also checks gofmt/goimports
```

## Deploying

### Portfolio → GitHub Pages

`.github/workflows/deploy-portfolio.yml` builds `apps/portfolio` on every push to `main` that changes the portfolio, its data, `shared/` or a plugin's portfolio part, and deploys it. One-time setup ([Quick start step 9](#9-turn-on-github-pages)): **Settings → Pages → Build and deployment → Source: GitHub Actions**, and **Settings → Pages → Custom domain** (`servenupphotos.net` here, with **Enforce HTTPS** on once the certificate is issued). Actions deploys ignore a `CNAME` file, so the domain lives only in that setting. The site is served from the domain root (Vite `base: "/"`), and `404.html` is a copy of `index.html` so deep links work.

### Pipeline → local machine or Raspberry Pi

The pipeline runs as two containers:

| Service | Port | Exposed? | Role |
| --- | --- | --- | --- |
| `bff-pipeline` | 8080 | yes (`PIPELINE_PORT`) | Serves the `client-pipeline` UI and `/api/*` |
| `be-pipeline` | 8081 | no (internal network only) | Go backend |

> **Frontend analogy:** `docker compose up` is like `pnpm dev:pipeline`, but each app runs in its own container instead of a terminal tab. The containers restart on their own after a crash or reboot.

#### Local machine (macOS / Linux / Windows)

1. Install [Docker Desktop](https://docs.docker.com/desktop/), or Docker Engine plus the Compose plugin on Linux.
2. From the repo root:

   ```sh
   cp .env.example .env            # optional: change PIPELINE_PORT
   docker compose up -d --build
   ```

3. Open <http://localhost:8080>. **Settings › Status** (`/settings/status`) should show both the BFF and the backend as `ok`.

This runs the production builds, so code changes need another `docker compose up -d --build`. While developing, use `pnpm dev:docker` instead (see [Pipeline in Docker with hot reload](#pipeline-in-docker-with-hot-reload)).

#### Raspberry Pi

Requires a Raspberry Pi 4 or 5 running **Raspberry Pi OS 64-bit** (arm64), with 4 GB of RAM or more: building the images and resizing full-size photos both take a lot of memory. The images are built on the Pi itself. Deploy with [Coolify](#with-coolify) or with Docker Compose directly (below).

1. Install Docker ([Debian install guide](https://docs.docker.com/engine/install/debian/)), and let your user run it without `sudo` ([post-install steps](https://docs.docker.com/engine/install/linux-postinstall/)):

   ```sh
   curl -fsSL https://get.docker.com | sh
   sudo usermod -aG docker $USER   # log out and back in afterwards
   sudo systemctl enable docker    # start Docker on boot
   ```

2. Clone the repo and start the pipeline:

   ```sh
   git clone https://github.com/<you>/<your-repo>.git
   cd <your-repo>
   cp .env.example .env
   docker compose up -d --build
   ```

   The first build on a Pi takes a few minutes; later builds reuse cached layers.

3. Open `http://<pi-hostname>.local:8080` (e.g. `http://raspberrypi.local:8080`) from any device on the same network.

Both services use `restart: unless-stopped`, so with Docker enabled at boot the pipeline comes back up after the Pi restarts.

The BFF gzips its JSON, scripts and styles, and tells browsers to keep the app's hashed files in `assets/` for good (`index.html` is checked on every load, so a new deploy still shows). Opening a page from another computer, such as over Tailscale, then downloads its code once instead of asking the Pi about it on every page change.

#### With Coolify

[Coolify](https://coolify.io/docs/get-started/installation) supports Raspberry Pi OS 64-bit and needs at least 2 cores and 2 GB of RAM of its own ([requirements](https://github.com/coollabsio/coolify-docs/blob/main/content/docs/start-with-self-hosted.mdx)). Only the pipeline goes on Coolify; the portfolio stays on GitHub Pages.

1. In Coolify, add a resource from this repository with the **Docker Compose** build pack and `/docker-compose.yml` as the Compose file.
2. Under **Environment Variables**, set `PIPELINE_PORT` to a host port no other app on the Pi uses (it starts at `8080`, the default in `docker-compose.yml`, and Coolify keeps your value when the Compose file changes; [defaults](https://github.com/coollabsio/coolify-docs/blob/main/content/docs/applications/builds/docker-compose.mdx)).
3. To serve the pipeline under a sub-path of a host your reverse proxy shares with other apps, such as `/photo-pipeline`, also set `BASE_URL` to it ([sub-path](docs/base-path.md)); leave it unset to serve it at the root.
4. Leave the services' domains empty and deploy. Open `http://<pi-hostname>:<PIPELINE_PORT>`, such as the Pi's Tailscale name; the pipeline has no login, so keep that port on a private network like a tailnet.

The `./apps/portfolio/src/data` folder mounted into `be-pipeline` starts empty under Coolify, which keeps relative bind folders in its own folder; the backend then downloads the photo data from GitHub instead. Settings stay on the `pipeline-data` volume across deploys.

> **Frontend analogy:** Coolify is a self-hosted Vercel dashboard on the Pi: it pulls the repo, runs `docker compose up --build` for you on each deploy, and keeps the environment variables in its UI instead of `.env`.

**Slow builds.** The deployment log shows "Adding build arguments to Docker Compose build command." and then nothing until both images are built, because Coolify hides the build's own output. Press **Show Debug Logs** on the deployment to see each step as it runs. A first build on a Pi takes a while: installing the packages, building the pipeline's UI with Vite and compiling the Go backend. Later builds reuse what hasn't changed: the package install reruns only when a `package.json` or `pnpm-lock.yaml` changes, and Go recompiles only the packages a change touches. Leave **Disable Build Cache** off, and use **Force deploy (without cache)** only when a build looks stuck on something old ([build cache](https://github.com/coollabsio/coolify-docs/blob/main/content/docs/applications/builds/overview.mdx)).

> **Frontend analogy:** Docker's layer cache works like a lockfile-keyed `node_modules` cache in CI: as long as the files a step depends on are the same, the step's result is reused instead of run again.

#### Day-to-day commands

```sh
docker compose ps                          # what's running
docker compose logs -f                     # follow logs (add bff-pipeline or be-pipeline to filter)
git pull && docker compose up -d --build   # update to the latest code
docker compose down                        # stop and remove the containers
```

#### Without Docker

You can also run the built apps directly with Node 22, pnpm and Go installed:

```sh
pnpm install --frozen-lockfile
pnpm --filter @servenup/client-pipeline --filter @servenup/bff-pipeline build
(cd apps/be-pipeline && go build -o bin/api ./cmd/api)

apps/be-pipeline/bin/api &              # Go backend on :8081
node apps/bff-pipeline/dist/index.js    # UI + API on :8080 (serves apps/client-pipeline/dist)
```

Environment variables (all optional): `PORT` (BFF port, default `8080`), `API_URL` (Go backend URL, default `http://localhost:8081`), `CLIENT_DIST` (path to the client build). The Go backend reads `PORT` (default `8081`).
