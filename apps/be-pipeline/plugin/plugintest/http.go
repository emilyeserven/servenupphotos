package plugintest

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"slices"
	"strings"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// Serve sends method path with body to h, as the BFF relays a request, and
// returns the answer.
func Serve(t testing.TB, h http.Handler, method, path, body string) *httptest.ResponseRecorder {
	t.Helper()
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequestWithContext(t.Context(), method, path, strings.NewReader(body)))
	return rec
}

// Routes is a mux with the plugin id's routes added by add, switched on.
func Routes(id string, add func(r *plugin.Router)) *http.ServeMux {
	mux := http.NewServeMux()
	add(plugin.NewRouter(mux, id, func() bool { return true }))
	return mux
}

// CheckKindsListed fails t for each of the plugin id's kinds that
// scripts/data-kinds.json doesn't list with its folder, combined file and the
// plugin's ID, read from a plugin's be-pipeline folder.
func CheckKindsListed(t testing.TB, id string, kinds ...plugin.DataKind) {
	t.Helper()
	raw, err := os.ReadFile("../../../scripts/data-kinds.json")
	if err != nil {
		t.Fatal(err)
	}
	var listed []struct{ Folder, All, Plugin string }
	if err := json.Unmarshal(raw, &listed); err != nil {
		t.Fatal(err)
	}
	for _, k := range kinds {
		if !slices.Contains(listed, struct{ Folder, All, Plugin string }{k.Folder, k.AllFile, id}) {
			t.Errorf("scripts/data-kinds.json doesn't list %s/%s for %s", k.Folder, k.AllFile, id)
		}
	}
}
