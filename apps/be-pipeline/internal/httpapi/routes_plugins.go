package httpapi

import "net/http"

// registerPluginRoutes adds the Plugins settings routes, listing the
// plugins, counting each one's data and switching one on or off, and then
// every plugin's own routes.
func registerPluginRoutes(mux *http.ServeMux, d routeDeps) {
	mux.HandleFunc("GET /plugins", handlePlugins(d.store, d.plugins))
	mux.HandleFunc("GET /plugins/usage", handlePluginUsage(d.store, d.gh, d.plugins))
	mux.HandleFunc("PUT /plugins/{id}", handleSwitchPlugin(d.store, d.gh, d.plugins))
	addPluginRoutes(mux, d)
}
