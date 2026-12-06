package httpapi

import "net/http"

// registerTripRoutes adds the routes for Trips, kept in the trips folder
// and combined into TRIPS.json.
func registerTripRoutes(mux *http.ServeMux, d routeDeps) {
	mux.HandleFunc("POST /trips/combine", handleCombineTrips(d.store, d.gh))
	mux.HandleFunc("PUT /trips/{id}", handleSaveTrip(d.store, d.gh))
	mux.HandleFunc("DELETE /trips/{id}", handleDeleteTrip(d.store, d.gh))
}
