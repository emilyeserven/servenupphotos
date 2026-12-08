package httpapi

import "net/http"

// registerAppearanceRoutes adds the routes of the Portfolio Appearance page: saving and removing
// the portfolio's look, and uploading its logo.
func registerAppearanceRoutes(mux *http.ServeMux, d routeDeps) {
	mux.HandleFunc("PUT /appearance/{id}", handleSaveAppearance(d.store, d.gh))
	mux.HandleFunc("DELETE /appearance/{id}", handleDeleteAppearance(d.store, d.gh))
	mux.HandleFunc("POST /appearance/logo", handleUploadLogo(d.store))
}
