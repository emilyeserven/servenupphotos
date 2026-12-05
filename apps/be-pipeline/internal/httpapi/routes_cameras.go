package httpapi

import "net/http"

// registerCameraRoutes adds the routes for custom lenses, combined into
// LENSES.json. Camera and lens overrides are the Camera Overrides plugin's
// (plugins/camera-overrides).
func registerCameraRoutes(mux *http.ServeMux, d routeDeps) {
	mux.HandleFunc("PUT /lenses/{id}", handleSaveCustomLens(d.store, d.gh))
	mux.HandleFunc("DELETE /lenses/{id}", handleDeleteCustomLens(d.store, d.gh))
}
