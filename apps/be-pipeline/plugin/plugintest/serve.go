package plugintest

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// Serve sends body to method path on the routes addRoutes adds for the
// switched-on plugin with the ID id, answering its recorder.
func Serve(t *testing.T, id string, addRoutes func(*plugin.Router), method, path, body string) *httptest.ResponseRecorder {
	t.Helper()
	mux := http.NewServeMux()
	addRoutes(plugin.NewRouter(mux, id, func() bool { return true }))
	rec := httptest.NewRecorder()
	mux.ServeHTTP(rec, httptest.NewRequestWithContext(t.Context(), method, path, strings.NewReader(body)))
	return rec
}
