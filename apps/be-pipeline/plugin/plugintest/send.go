package plugintest

import (
	"encoding/json"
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

// Answer is the T in rec's body, the answer of a route that Send sent to. It
// fails the test when the route didn't answer 200 or its body isn't a T.
func Answer[T any](t *testing.T, rec *httptest.ResponseRecorder) T {
	t.Helper()
	var got T
	if err := json.Unmarshal(rec.Body.Bytes(), &got); err != nil || rec.Code != http.StatusOK {
		t.Fatalf("the route answered %d %s: %v", rec.Code, rec.Body, err)
	}
	return got
}
