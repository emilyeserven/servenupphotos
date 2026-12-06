package httpapi

import (
	"bytes"
	"context"
	"net/http"
	"os"
	"path/filepath"
	"slices"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/github"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// pluginUsage is how much data one plugin has, as the Plugins settings page
// shows it, to find the plugins nobody uses.
type pluginUsage struct {
	// ID is the plugin's folder name under plugins/, such as "trips".
	ID string `json:"id"`
	// KeepsData is whether the plugin keeps data of its own in the photo
	// data: data kinds, folders the host keeps for it or photo fields. A
	// plugin that keeps none, such as a portfolio view, can still have
	// settings or local files.
	KeepsData bool `json:"keepsData"`
	// Files is how many files its data kinds and data folders have, as the
	// next Commit will have them.
	Files int `json:"files"`
	// Photos is how many photo files have a value under one of its photo
	// fields, as the next Commit will have them.
	Photos int `json:"photos"`
	// Settings is whether it has settings saved in Settings.
	Settings bool `json:"settings"`
	// LocalFiles is how many files are in its own folder next to the
	// settings file, such as Post Directly to Instagram's queue.
	LocalFiles int `json:"localFiles"`
}

// handlePluginUsage lists how much data each plugin has, so the Plugins
// settings page can point out the ones without any.
func handlePluginUsage(store *settings.Store, gh *github.Client, plugins []plugin.Plugin) http.HandlerFunc {
	return withGitHub(store, publishTimeout, "Couldn't count the plugins' data.", func(ctx context.Context, _ *http.Request, cfg settings.GitHub) (any, error) {
		folders, fields := usageSources(plugins)
		counts, err := gh.DataCounts(ctx, cfg, folders, fields)
		if err != nil {
			return nil, err
		}
		out := make([]pluginUsage, 0, len(plugins))
		for _, p := range plugins {
			out = append(out, usageOf(store, p, counts))
		}
		return map[string]any{"plugins": out}, nil
	})
}

// usageSources are every plugin's data folders (its DataKinds' and its
// DataFolders) and photo fields, each once.
func usageSources(plugins []plugin.Plugin) (folders, fields []string) {
	for _, p := range plugins {
		folders = append(folders, dataFolders(p)...)
		fields = append(fields, p.PhotoFields...)
	}
	slices.Sort(folders)
	slices.Sort(fields)
	return slices.Compact(folders), slices.Compact(fields)
}

// dataFolders are the folders of the photo data whose files are p's data:
// its DataKinds' and its DataFolders.
func dataFolders(p plugin.Plugin) []string {
	out := slices.Clone(p.DataFolders)
	for _, k := range p.DataKinds {
		out = append(out, k.Folder)
	}
	return out
}

// usageOf is how much data p has, from counts and from store's settings
// file and the folder next to it.
func usageOf(store *settings.Store, p plugin.Plugin, counts github.DataCounts) pluginUsage {
	u := pluginUsage{ID: p.ID}
	folders := dataFolders(p)
	u.KeepsData = len(folders) > 0 || len(p.PhotoFields) > 0
	for _, folder := range folders {
		u.Files += counts.Files[folder]
	}
	// A photo with two of the plugin's fields counts for each; a plugin
	// with several fields usually fills them together, so take the most.
	for _, field := range p.PhotoFields {
		u.Photos = max(u.Photos, counts.Photos[field])
	}
	saved, err := store.PluginSettings(p.ID)
	u.Settings = err == nil && hasSettings(saved)
	entries, err := os.ReadDir(filepath.Join(store.Dir(), "plugins", p.ID))
	if err == nil {
		u.LocalFiles = len(entries)
	}
	return u
}

// hasSettings reports whether saved, a plugin's saved settings, holds
// anything.
func hasSettings(saved []byte) bool {
	trimmed := bytes.TrimSpace(saved)
	return len(trimmed) > 0 && !bytes.Equal(trimmed, []byte("null")) && !bytes.Equal(trimmed, []byte("{}"))
}
