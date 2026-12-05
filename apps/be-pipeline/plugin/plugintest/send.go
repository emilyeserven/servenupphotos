package plugintest

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// Send sends body to method path on a switched-on router for the plugin with this ID, after
// addRoutes adds the plugin's routes to it, and answers the recorder holding the response.
func Send(t *testing.T, id string, addRoutes func(*plugin.Router), method, path, body string) *httptest.ResponseRecorder {
	t.Helper()
	mux := http.NewServeMux()
	addRoutes(plugin.NewRouter(mux, id, func() bool { return true }))
	rec := httptest.NewRecorder()
	mux.ServeHTTP(rec, httptest.NewRequestWithContext(t.Context(), method, path, strings.NewReader(body)))
	return rec
}
