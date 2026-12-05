# Go duplicate check

`pnpm check go-dupes` (`scripts/checks/go-dupes.mjs`) fails when Go code is copied between the backend and a plugin, or between two plugins, such as each plugin's tests writing its own fake of the same host service. It runs in `pnpm check` and in CI's Go job.

> **Frontend analogy:** it's fallow's duplicate check for the Go side. The backend and each plugin's Go part are separate modules, like separate packages in the pnpm workspace, and this compares all of them at once.

## Why golangci-lint misses these

golangci-lint already runs [dupl](https://golangci-lint.run/docs/linters/configuration/#dupl) on the backend (`apps/be-pipeline/.golangci.yml`, 200 tokens). It can't catch copies between plugins, for three reasons:

- golangci-lint lints one module at a time, and each `plugins/*/be-pipeline` is a module of its own, so copies in two modules are never compared.
- It reads its config from the folder it runs in and the folders above it. The plugins aren't under `apps/be-pipeline`, so they run with the defaults, which leave dupl off.
- A copied test fake is about 15 lines, well under its 200-token threshold.

## What it checks

The check runs the standalone [dupl](https://github.com/mibk/dupl) (the version in `DUPL`, fetched by `go run`) once over `apps/be-pipeline` and every `plugins/*/be-pipeline`, at 40 tokens, about four lines. It keeps only the clone groups with copies in more than one module; copies within one module are left to golangci-lint.

A group is named by its files, without line numbers, so moving the code around doesn't change it. The groups that were already there when the check was added are listed in `scripts/go-dupes-baseline.json` and pass; any other group fails. When one in the baseline is gone, the check says so, and its line can be removed.

## Fixing a failure

Share the code instead of copying it:

- A test stand-in for a host service goes in `apps/be-pipeline/plugin/plugintest`, as `plugintest.Data` does for `plugin.Data` and `plugintest.Settings` for `plugin.SettingsStore`. A secret saved in a plugin's settings is shown with `plugin.StatusOf`.
- Other code a plugin and the host both need goes in `apps/be-pipeline/plugin`, the one package plugins import.

Only when a pull request deliberately keeps a copy, run `node scripts/checks/go-dupes.mjs --update` and commit the changed baseline.

Without Go installed the check is skipped. CI's Go job sets `REQUIRE_GO`, so there it fails instead of skipping.
