package httpapi

import (
	"context"
	"log/slog"
	"net/http"
	"path/filepath"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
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
	// Enabled is whether the plugin's switch is on.
	Enabled bool `json:"enabled"`
}

// pluginSwitch is the body of PUT /plugins/{id}.
type pluginSwitch struct {
	Enabled bool `json:"enabled"`
}

// handlePlugins lists every plugin compiled into the backend, with whether
// each is switched on.
func handlePlugins(store *settings.Store, plugins []plugin.Plugin) http.HandlerFunc {
	return func(w http.ResponseWriter, _ *http.Request) {
		out := make([]pluginInfo, 0, len(plugins))
		for _, p := range plugins {
			on, err := store.PluginOn(p.ID, p.OnByDefault)
			if err != nil {
				writeError(w, http.StatusInternalServerError, "Couldn't read the plugin switches from Settings ("+err.Error()+").")
				return
			}
			out = append(out, pluginInfo{ID: p.ID, Name: p.Name, Description: p.Description, Enabled: on})
		}
		writeJSON(w, http.StatusOK, map[string]any{"plugins": out})
	}
}

// handleSwitchPlugin turns one plugin on or off and answers it as
// GET /plugins lists it. Its routes and background work follow the switch
// from the next request on, with no restart.
func handleSwitchPlugin(store *settings.Store, plugins []plugin.Plugin) http.HandlerFunc {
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
		writeJSON(w, http.StatusOK, pluginInfo{ID: p.ID, Name: p.Name, Description: p.Description, Enabled: body.Enabled})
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
// logger tagged with its ID and a folder for its files next to the settings.
func pluginServices(store *settings.Store, p plugin.Plugin) plugin.Services {
	dir := ""
	if store != nil {
		dir = filepath.Join(store.Dir(), "plugins", p.ID)
	}
	return plugin.Services{
		Enabled: func() bool {
			on, err := store.PluginOn(p.ID, p.OnByDefault)
			return err == nil && on
		},
		Logger: slog.Default().With("plugin", p.ID),
		Dir:    dir,
	}
}

// addPluginRoutes adds every plugin's own routes to mux, each answering 404
// while its plugin is off.
func addPluginRoutes(mux *http.ServeMux, d routeDeps) {
	for _, p := range d.plugins {
		if p.Routes == nil {
			continue
		}
		s := pluginServices(d.store, p)
		p.Routes(plugin.NewRouter(mux, p.ID, s.Enabled), s)
	}
}

// runPlugins starts every plugin's background work, each in its own
// goroutine, until ctx ends.
func runPlugins(ctx context.Context, d routeDeps) {
	for _, p := range d.plugins {
		if p.Start == nil {
			continue
		}
		go p.Start(ctx, pluginServices(d.store, p))
	}
}
