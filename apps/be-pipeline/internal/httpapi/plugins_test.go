package httpapi

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"reflect"
	"strings"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// pluginRouter is the backend's routes with demo, a plugin that's off by
// default and answers GET /demo/hi.
func pluginRouter(t *testing.T) http.Handler {
	t.Helper()
	store := settings.NewStore(filepath.Join(t.TempDir(), "settings.json"))
	d := newRouteDeps(nil, store, newGitHub(store, ""))
	d.plugins = []plugin.Plugin{{
		ID: "demo", Name: "Demo", Description: "Says hi.",
		Routes: func(r *plugin.Router, _ plugin.Services) {
			r.HandleFunc("GET /demo/hi", func(w http.ResponseWriter, _ *http.Request) {
				writeJSON(w, http.StatusOK, map[string]string{"message": "hi"})
			})
		},
	}}
	return routes(d)
}

func serve(t *testing.T, h http.Handler, method, path, body string) *httptest.ResponseRecorder {
	t.Helper()
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequestWithContext(t.Context(), method, path, strings.NewReader(body)))
	return rec
}

func TestPluginSwitch(t *testing.T) {
	h := pluginRouter(t)

	var list struct{ Plugins []pluginInfo }
	if err := json.NewDecoder(serve(t, h, http.MethodGet, "/plugins", "").Body).Decode(&list); err != nil {
		t.Fatal(err)
	}
	want := pluginInfo{ID: "demo", Name: "Demo", Description: "Says hi.", Requires: []string{}}
	if len(list.Plugins) != 1 || !reflect.DeepEqual(list.Plugins[0], want) {
		t.Fatalf("GET /plugins = %+v, want [%+v]", list.Plugins, want)
	}
	if rec := serve(t, h, http.MethodGet, "/demo/hi", ""); rec.Code != http.StatusNotFound {
		t.Fatalf("off: GET /demo/hi = %d, want 404", rec.Code)
	}

	rec := serve(t, h, http.MethodPut, "/plugins/demo", `{"enabled":true}`)
	var got pluginInfo
	if err := json.NewDecoder(rec.Body).Decode(&got); err != nil || !got.Enabled || !got.SwitchedOn {
		t.Fatalf("PUT /plugins/demo = %d %+v (%v), want enabled", rec.Code, got, err)
	}
	if rec := serve(t, h, http.MethodGet, "/demo/hi", ""); rec.Code != http.StatusOK {
		t.Fatalf("on: GET /demo/hi = %d, want 200", rec.Code)
	}
}

func TestPluginSwitchUnknown(t *testing.T) {
	if rec := serve(t, pluginRouter(t), http.MethodPut, "/plugins/nope", `{"enabled":true}`); rec.Code != http.StatusNotFound {
		t.Fatalf("PUT /plugins/nope = %d, want 404", rec.Code)
	}
}
