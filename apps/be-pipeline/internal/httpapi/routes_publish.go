package httpapi

import "net/http"

// registerPublishRoutes adds the Publish routes: every photo file, as the
// photo pickers and the Instagram plugin's calendar read them, and the
// Dashboard's Needs attention, which reads the same files cut down.
func registerPublishRoutes(mux *http.ServeMux, d routeDeps) {
	mux.HandleFunc("GET /publish/instagram", handleSocialCalendar(d.store, d.gh))
	mux.HandleFunc("GET /attention", handleAttention(d.store, d.gh))
}
