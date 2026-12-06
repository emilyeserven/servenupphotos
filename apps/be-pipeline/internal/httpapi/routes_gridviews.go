package httpapi

import "net/http"

// registerGridViewRoutes adds the routes for the portfolio Grid's view
// switches, combined into GRIDVIEWS.json.
func registerGridViewRoutes(mux *http.ServeMux, d routeDeps) {
	mux.HandleFunc("GET /grid-views", handleGridViews(d.store, d.gh))
	mux.HandleFunc("PUT /grid-views/{id}", handleSaveGridView(d.store, d.gh))
}
