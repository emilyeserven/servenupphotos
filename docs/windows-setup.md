# Windows setup

How to get this repository running on a fresh Windows 10 or 11 computer, both the pipeline in Docker and the tools for changing the code, by working inside WSL 2 (a real Linux that Windows runs alongside itself).

## Why WSL 2 and not plain Windows

The repository is written for a Unix shell, and CI only ever runs it on Linux (`runs-on: ubuntu-latest`). On plain Windows several things break or crawl:

- Some `package.json` scripts and README commands use Unix commands and syntax, such as `rm -rf`, `VAR=value command`, `find`, `sed -i` and `cp`, which PowerShell and `cmd.exe` (the shell pnpm runs scripts in on Windows) don't understand.
- `pnpm dev:docker` relies on Compose Watch and Vite noticing saved files. Linux containers only get those change events when the files live in the Linux file system, and files on `C:\` reach Docker through a slower cross-OS file share ([Docker's WSL best practices](https://docs.docker.com/desktop/features/wsl/best-practices/)).
- Docker Desktop on Windows already runs its Linux containers inside WSL 2 ([Docker Desktop WSL 2 backend](https://docs.docker.com/desktop/features/wsl/)), so WSL is on the machine either way.

So the recommended route is: Docker Desktop on Windows, and everything else (the clone, Node, pnpm, Go, your terminal) inside an Ubuntu distribution in WSL 2. Your Windows browser and editor still work as normal.

> **Frontend analogy:** WSL 2 is like a dev container that Windows keeps open in the background. The project lives on its Linux disk and runs with Linux tools, while VS Code and your browser on Windows reach it as if it were local, the same way `localhost:5173` reaches a Vite server inside a container.

## 1. Install WSL 2 with Ubuntu

Open PowerShell as Administrator and run:

```powershell
wsl --install
```

This turns on WSL 2 and installs Ubuntu ([Install WSL](https://learn.microsoft.com/en-us/windows/wsl/install), [Install Ubuntu on WSL 2](https://documentation.ubuntu.com/wsl/latest/howto/install-ubuntu-wsl2/)). Restart when it asks, then open **Ubuntu** from the Start menu and choose a Linux user name and password. Run `wsl --update` once so WSL is new enough for Docker Desktop (2.1.5 or later; `wsl --version` shows it).

Every command from here on runs in the Ubuntu terminal unless it says PowerShell. Windows Terminal opens Ubuntu tabs from its drop-down.

## 2. Install Docker Desktop

Install [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/) and start it. In its **Settings**:

- **General**: **Use the WSL 2 based engine** is on (the default).
- **Resources › WSL integration**: turn on your Ubuntu distribution, so `docker` works from the Ubuntu terminal.

Check from Ubuntu with `docker compose version`. `pnpm dev:docker` needs Compose 2.22 or newer for Compose Watch.

## 3. Install Git and clone inside Linux

```sh
sudo apt update && sudo apt install -y git
git config --global core.autocrlf input
mkdir -p ~/code && cd ~/code
git clone https://github.com/<you>/<your-repo>.git
cd <your-repo>
```

Clone into your Linux home folder (`~/code/...`), not under `/mnt/c/...`, and clone with Git in Ubuntu, not Git for Windows. See [Line endings](#line-endings) for why.

To see the files from Windows, run `explorer.exe .` in the clone, or open `\\wsl$\Ubuntu\home\<linux-user>\code` in File Explorer.

**Only using the pipeline?** You're done with setup: carry on from the README's [Quick start](../README.md#quick-start) step 2. Step 5 (`docker compose up -d --build`) runs in this Ubuntu terminal, and <http://localhost:8080> opens in your Windows browser. Your photos can stay in your Windows folders, since the pipeline picks them through the browser.

## 4. Install the tools for changing the code

The versions come from the repository, so these steps stay right when they change:

- **Node and pnpm.** Install [nvm](https://github.com/nvm-sh/nvm#installing-and-updating), then run `nvm install` in the clone, which reads `.nvmrc`. Then `corepack enable`, which picks the pnpm version in `package.json`'s `packageManager` ([pnpm installation](https://pnpm.io/installation#using-corepack)). Node 25 and later no longer ship Corepack, so on those run `npm install -g corepack` first ([Node.js Corepack docs](https://nodejs.org/api/corepack.html)).
- **Go**, the version on the `go` line of `apps/be-pipeline/go.mod`. Download the Linux `amd64` archive from [go.dev/dl](https://go.dev/dl/) and follow [Download and install](https://go.dev/doc/install), which unpacks it into `/usr/local/go` and adds it to your `PATH`.
- **ExifTool**, for `pnpm dev:pipeline` and the EXIF tests outside Docker: `sudo apt install -y libimage-exiftool-perl`.
- **golangci-lint v2**, for `golangci-lint run`, at the version `.github/workflows/ci.yml` pins ([install](https://golangci-lint.run/welcome/install/)).
- **Chromium for `pnpm shot`**, once, after `pnpm install`: `pnpm exec playwright-core install chromium`. If it then fails to start for missing libraries, `sudo pnpm exec playwright-core install-deps chromium` adds them.

## 5. First run

```sh
pnpm install
pnpm docs:gen   # writes docs/reference/, which is git-ignored, so a fresh clone has none
pnpm build
pnpm test
pnpm dev        # portfolio on http://localhost:5173/, pipeline on http://localhost:5174
```

`pnpm docs:gen` writes the generated lists the docs link to ([Reference docs](reference-docs.md)); until it runs, those links lead nowhere. `pnpm check` runs it too. WSL forwards `localhost`, so the dev servers open in your Windows browser.

For an editor, VS Code with the [WSL extension](https://code.visualstudio.com/docs/remote/wsl) is the smoothest: run `code .` in the clone and VS Code on Windows edits and runs everything inside Ubuntu. Claude Code installs and runs inside Ubuntu the same way.

## Gotchas

### Line endings

Windows ends lines with CRLF, Linux with LF, and the repository has no `.gitattributes` to settle it. Git for Windows usually checks files out as CRLF (`core.autocrlf true`), which breaks the bash scripts (`/bin/bash^M: bad interpreter`) and makes `pnpm fmt:check` complain. Cloning inside Ubuntu with `core.autocrlf input` keeps every file LF ([GitHub: line endings](https://docs.github.com/en/get-started/git-basics/configuring-git-to-handle-line-endings)). Don't run Git for Windows (or a Windows Git GUI) on the WSL clone, since it brings its own setting with it.

### Where the files live

Keep the clone on the Linux side. A clone under `/mnt/c/` works but makes `pnpm install`, builds and Go tests much slower and stops the hot reload from seeing saves ([Working across file systems](https://learn.microsoft.com/en-us/windows/wsl/filesystems)).

### Memory

WSL 2 and Docker share one virtual machine, which gets a share of your RAM. Building the images and resizing full-size photos both use a lot of it, so on a machine with 8 GB or less, close other apps during the first `docker compose up --build`, or raise the limit with `memory=` in `%UserProfile%\.wslconfig` ([WSL settings](https://learn.microsoft.com/en-us/windows/wsl/wsl-config)).

### Path length and symlinks

Neither is a problem inside WSL, which is another reason to use it. On plain Windows, paths are limited to 260 characters unless long paths are turned on, and pnpm's `node_modules` (deep `.pnpm` folders, built from links) plus some long photo file names in `apps/portfolio/src/data/` can pass that.

## If you must use plain Windows

Running only the pipeline works from PowerShell with Docker Desktop: clone with `git clone -c core.autocrlf=false -c core.longpaths=true ...`, then `copy .env.example .env` and `docker compose up -d --build`. Changing the code this way isn't supported: some scripts and commands in the README won't run, and hot reload under `pnpm dev:docker` may not notice saves.
