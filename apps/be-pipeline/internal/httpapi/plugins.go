package httpapi

import (
	"context"
	"encoding/json"
	"log/slog"
	"maps"
	"net/http"
	"path/filepath"
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/github"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/storage"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/versions"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// pluginInfo is one plugin as the Plugins settings page lists it.
type pluginInfo struct {
	// ID is the plugin's folder name under plugins/, such as "instagram".
	ID string `json:"id"`
	// Name is what the page calls the plugin.
	Name string `json:"name"`
	// Description is one sentence saying what the plugin adds.
	Description string `json:"description"`
	// Icon is the Lucide icon on the plugin's tile, by its kebab-case name,
	// such as "book-open"; empty when the plugin names none.
	Icon string `json:"icon"`
	// Enabled is whether the plugin is on: its switch is on, and so is
	// every plugin it requires.
	Enabled bool `json:"enabled"`
	// SwitchedOn is whether the plugin's own switch is on, which Settings
	// shows; it's off while a plugin it requires is off, whatever this says.
	SwitchedOn bool `json:"switchedOn"`
	// Requires are the IDs of the plugins it needs on, such as "instagram";
	// empty when it needs none.
	Requires []string `json:"requires"`
	// FieldRules is whether the plugin writes over the photos' EXIF values
	// (plugin.Plugin.FieldRules), so the pages know to keep what its rules
	// already wrote while it's off; left out when it doesn't.
	FieldRules bool `json:"fieldRules,omitempty"`
	// NeedsLLM is whether the plugin is an LLM feature as a whole
	// (plugin.Plugin.NeedsLLM), off while the LLM features are off in
	// Settings, so its tile can say so; left out when it isn't.
	NeedsLLM bool `json:"needsLlm,omitempty"`
}

// pluginSwitch is the body of PUT /plugins/{id}.
type pluginSwitch struct {
	Enabled bool `json:"enabled"`
}

// handlePlugins lists every plugin compiled into the backend, with whether
// each is switched on and whether it's on, which also needs the plugins it
// requires on.
func handlePlugins(store *settings.Store, plugins []plugin.Plugin) http.HandlerFunc {
	return func(w http.ResponseWriter, _ *http.Request) {
		// Read the switches once first, so a settings file that can't be read
		// is an error rather than every plugin off.
		if _, err := store.PluginOn("", false); err != nil {
			writeError(w, http.StatusInternalServerError, "Couldn't read the plugin switches from Settings ("+err.Error()+").")
			return
		}
		out := make([]pluginInfo, 0, len(plugins))
		for _, p := range plugins {
			out = append(out, infoOf(store, p))
		}
		writeJSON(w, http.StatusOK, map[string]any{"plugins": out})
	}
}

// infoOf is the plugin p as GET /plugins lists it, with its switches as
// store has them.
func infoOf(store *settings.Store, p plugin.Plugin) pluginInfo {
	requires := p.Requires
	if requires == nil {
		requires = []string{}
	}
	return pluginInfo{
		ID: p.ID, Name: p.Name, Description: p.Description, Icon: p.Icon,
		Enabled: pluginOn(store)(p), SwitchedOn: switchedOn(store)(p), Requires: requires,
		FieldRules: p.FieldRules != nil, NeedsLLM: p.NeedsLLM,
	}
}

// handleSwitchPlugin turns one plugin on or off and answers it as
// GET /plugins lists it. Its routes and background work follow the switch
// from the next request on, with no restart. The switch is also saved as a
// change waiting for Commit (plugins/<id>.json), so the portfolio's next
// build follows it too; when that can't be saved, such as before GitHub is
// set up, the switch still works in the pipeline.
func handleSwitchPlugin(store *settings.Store, gh *github.Client, plugins []plugin.Plugin) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		p, ok := findPlugin(plugins, r.PathValue("id"))
		if !ok {
			writeError(w, http.StatusNotFound, "There's no plugin called "+r.PathValue("id")+".")
			return
		}
		var body pluginSwitch
		if !decodeEntryUpTo(w, r, &body, "plugin switch", 1<<10) {
			return
		}
		if err := store.SetPlugin(p.ID, body.Enabled); err != nil {
			writeError(w, http.StatusInternalServerError, "Couldn't save the plugin switch ("+err.Error()+").")
			return
		}
		saveSwitchForPortfolio(r.Context(), store, gh, p.ID, body.Enabled)
		writeJSON(w, http.StatusOK, infoOf(store, p))
	}
}

// saveSwitchForPortfolio saves the plugin with id's switch as a change
// waiting for Commit, for the portfolio's build, logging why when it can't.
func saveSwitchForPortfolio(ctx context.Context, store *settings.Store, gh *github.Client, id string, enabled bool) {
	if gh == nil {
		return
	}
	cfg, err := store.GitHub()
	if err != nil || cfg.Repo == "" {
		return
	}
	ctx, cancel := context.WithTimeout(ctx, publishTimeout)
	defer cancel()
	if _, err := gh.SavePluginSwitch(ctx, cfg, id, enabled); err != nil {
		slog.Warn("couldn't save the plugin switch for the portfolio", "plugin", id, "err", err)
	}
}

// findPlugin is the plugin with this ID.
func findPlugin(plugins []plugin.Plugin, id string) (plugin.Plugin, bool) {
	for _, p := range plugins {
		if p.ID == id {
			return p, true
		}
	}
	return plugin.Plugin{}, false
}

// pluginServices is what the backend hands the plugin p: its switch, a
// logger tagged with its ID, its settings, the photos, picture uploads and
// its own data files, and a folder for its files next to the settings.
func pluginServices(d routeDeps, p plugin.Plugin) plugin.Services {
	store := d.store
	dir := ""
	if store != nil {
		dir = filepath.Join(store.Dir(), "plugins", p.ID)
	}
	return plugin.Services{
		Enabled:     func() bool { return pluginOn(store)(p) },
		LLMEnabled:  llmOn(store),
		Logger:      slog.Default().With("plugin", p.ID),
		Settings:    pluginSettings{store: store, id: p.ID},
		Photos:      pluginPhotos{store: store},
		Pictures:    pluginPictures{store: store},
		Data:        pluginData{store: store, gh: d.gh, kinds: p.DataKinds},
		Albums:      pluginAlbums{store: store, gh: d.gh, keys: p.AlbumFields},
		Places:      pluginPlaces{store: store, gh: d.gh},
		PhotoGroups: pluginGroups{store: store, gh: d.gh, kinds: p.DataKinds},
		GitHub:      pluginGitHub{store: store, gh: d.gh},
		Dir:         dir,
	}
}

// pluginSettings keeps one plugin's own settings in the settings file.
type pluginSettings struct {
	store *settings.Store
	id    string
}

// Read fills into with the plugin's saved settings, if it has any.
func (p pluginSettings) Read(into any) error {
	raw, err := p.store.PluginSettings(p.id)
	if err != nil || raw == nil {
		return err
	}
	return json.Unmarshal(raw, into)
}

// Update fills into, lets edit change it, and saves it when edit says to.
func (p pluginSettings) Update(into any, edit func() bool) error {
	return p.store.UpdatePluginSettings(p.id, func(raw json.RawMessage) (json.RawMessage, bool, error) {
		if raw != nil {
			if err := json.Unmarshal(raw, into); err != nil {
				return nil, false, err
			}
		}
		if !edit() {
			return nil, false, nil
		}
		next, err := json.Marshal(into)
		return next, err == nil, err
	})
}

// pluginPhotos is what plugins can do with the photos in R2, with the R2
// settings from Settings.
type pluginPhotos struct {
	store *settings.Store
}

// CutOriginal cuts a part of a photo's original and puts it in R2 as a JPEG
// (storage.CutOriginal).
func (p pluginPhotos) CutOriginal(ctx context.Context, key, folder, name string, quality int, cut func(int, int) plugin.Cut) (plugin.Image, error) {
	cfg, err := p.store.R2()
	if err != nil {
		return plugin.Image{}, err
	}
	area := func(w, h int) (versions.Part, int, int) {
		c := cut(w, h)
		return versions.Part{X: c.X, Y: c.Y, Width: c.Width, Height: c.Height}, c.OutWidth, c.OutHeight
	}
	img, err := storage.CutOriginal(ctx, cfg, key, folder, name, quality, area)
	return plugin.Image{URL: img.URL, Key: img.Key, Width: img.Width, Height: img.Height}, err
}

// withPluginTimeouts is the backend's own relay timeouts with every plugin's
// added, for GET /timeouts.
func withPluginTimeouts(own map[string]time.Duration, plugins []plugin.Plugin) map[string]time.Duration {
	all := maps.Clone(own)
	for _, p := range plugins {
		maps.Copy(all, p.Timeouts)
	}
	return all
}

// addPluginRoutes adds every plugin's own routes to mux, each answering 404
// while its plugin is off.
func addPluginRoutes(mux *http.ServeMux, d routeDeps) {
	for _, p := range d.plugins {
		if p.Routes == nil {
			continue
		}
		s := pluginServices(d, p)
		p.Routes(plugin.NewRouter(mux, p.ID, s.Enabled).WithLLM(s.LLMEnabled), s)
	}
}

// runPlugins starts every plugin's background work, each in its own
// goroutine, until ctx ends.
func runPlugins(ctx context.Context, d routeDeps) {
	for _, p := range d.plugins {
		if p.Start == nil {
			continue
		}
		go p.Start(ctx, pluginServices(d, p))
	}
}

// pluginOn reports whether a plugin is on in store's settings: its own switch
// and those of the plugins it requires (plugin.On), and the LLM features'
// switch for a plugin that needs them (plugin.Plugin.NeedsLLM). It's what the plugin's
// routes and background work check, and the host's own code that asks a
// plugin for something, such as its field rules. With no store, every plugin
// is off.
func pluginOn(store *settings.Store) github.PluginOn {
	return func(p plugin.Plugin) bool {
		own := switchedOn(store)
		llm := llmOn(store)
		return plugin.On(p, func(q plugin.Plugin) bool {
			return own(q) && (!q.NeedsLLM || llm())
		})
	}
}

// switchedOn reports whether a plugin's own switch is on in store's
// settings, whatever the plugins it requires are. With no store, every
// plugin is off.
func switchedOn(store *settings.Store) func(plugin.Plugin) bool {
	return func(p plugin.Plugin) bool {
		if store == nil {
			return false
		}
		on, err := store.PluginOn(p.ID, p.OnByDefault)
		return err == nil && on
	}
}
