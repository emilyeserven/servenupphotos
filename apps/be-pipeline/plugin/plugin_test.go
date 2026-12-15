package plugin

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestRouterAnswersOnlyWhileOn(t *testing.T) {
	on := false
	mux := http.NewServeMux()
	NewRouter(mux, "demo", func() bool { return on }).HandleFunc("GET /demo/hi", func(w http.ResponseWriter, _ *http.Request) {
		_, _ = w.Write([]byte("hi"))
	})

	get := func() *httptest.ResponseRecorder {
		rec := httptest.NewRecorder()
		mux.ServeHTTP(rec, httptest.NewRequestWithContext(t.Context(), http.MethodGet, "/demo/hi", nil))
		return rec
	}
	if rec := get(); rec.Code != http.StatusNotFound || !strings.Contains(rec.Body.String(), "plugin is off") {
		t.Fatalf("off: status %d, body %q; want 404 saying the plugin is off", rec.Code, rec.Body.String())
	}
	on = true
	if rec := get(); rec.Code != http.StatusOK || rec.Body.String() != "hi" {
		t.Fatalf("on: status %d, body %q; want 200 hi", rec.Code, rec.Body.String())
	}
}

func TestHandleLLMAnswersOnlyWhileTheLLMFeaturesAreOn(t *testing.T) {
	llm := false
	mux := http.NewServeMux()
	r := NewRouter(mux, "demo", func() bool { return true }).WithLLM(func() bool { return llm })
	r.HandleLLM("POST /demo/preview", func(w http.ResponseWriter, _ *http.Request) {
		_, _ = w.Write([]byte("read"))
	})
	r.HandleFunc("GET /demo/plain", func(w http.ResponseWriter, _ *http.Request) {
		_, _ = w.Write([]byte("plain"))
	})

	call := func(method, path string) *httptest.ResponseRecorder {
		rec := httptest.NewRecorder()
		mux.ServeHTTP(rec, httptest.NewRequestWithContext(t.Context(), method, path, nil))
		return rec
	}
	if rec := call(http.MethodPost, "/demo/preview"); rec.Code != http.StatusForbidden || !strings.Contains(rec.Body.String(), "LLM features are off") {
		t.Fatalf("LLM off: status %d, body %q; want 403 saying they're off", rec.Code, rec.Body.String())
	}
	if rec := call(http.MethodGet, "/demo/plain"); rec.Code != http.StatusOK {
		t.Fatalf("a route that isn't an LLM feature answered %d while they're off", rec.Code)
	}
	llm = true
	if rec := call(http.MethodPost, "/demo/preview"); rec.Code != http.StatusOK || rec.Body.String() != "read" {
		t.Fatalf("LLM on: status %d, body %q; want 200 read", rec.Code, rec.Body.String())
	}
}

func TestRouterRefusesAnotherPluginsPath(t *testing.T) {
	for _, pattern := range []string{"GET /other/x", "GET /demox", "GET /", "/demo/x"} {
		t.Run(pattern, func(t *testing.T) {
			defer func() {
				if recover() == nil {
					t.Errorf("HandleFunc(%q) didn't panic", pattern)
				}
			}()
			NewRouter(http.NewServeMux(), "demo", func() bool { return true }).HandleFunc(pattern, func(http.ResponseWriter, *http.Request) {})
		})
	}
}

func TestRegister(t *testing.T) {
	t.Cleanup(func() { registered = nil })
	Register(Plugin{ID: "zebra"})
	Register(Plugin{ID: "apple-pie"})
	got := All()
	if len(got) != 2 || got[0].ID != "apple-pie" || got[1].ID != "zebra" {
		t.Fatalf("All() = %v, want apple-pie then zebra", got)
	}
	for _, id := range []string{"zebra", "Not_Kebab", ""} {
		t.Run(id, func(t *testing.T) {
			defer func() {
				if recover() == nil {
					t.Errorf("Register(%q) didn't panic", id)
				}
			}()
			Register(Plugin{ID: id})
		})
	}
}

func TestOnNeedsEveryRequiredPlugin(t *testing.T) {
	t.Cleanup(func() { registered = nil })
	Register(Plugin{ID: "base"})
	Register(Plugin{ID: "middle", Requires: []string{"base"}})
	Register(Plugin{ID: "top", Requires: []string{"middle"}})
	Register(Plugin{ID: "orphan", Requires: []string{"missing"}})
	Register(Plugin{ID: "loop-a", Requires: []string{"loop-b"}})
	Register(Plugin{ID: "loop-b", Requires: []string{"loop-a"}})
	top, _ := find("top")
	orphan, _ := find("orphan")
	loop, _ := find("loop-a")

	switches := map[string]bool{"base": true, "middle": true, "top": true, "orphan": true, "loop-a": true, "loop-b": true}
	switchedOn := func(p Plugin) bool { return switches[p.ID] }
	if !On(top, switchedOn) {
		t.Error("top is off with every plugin it needs on")
	}
	if On(orphan, switchedOn) {
		t.Error("a plugin needing one that isn't registered is on")
	}
	if On(loop, switchedOn) {
		t.Error("plugins that need each other are on")
	}
	switches["base"] = false
	if On(top, switchedOn) {
		t.Error("top is on while base, which middle needs, is off")
	}
	switches["base"], switches["top"] = true, false
	if On(top, switchedOn) {
		t.Error("top is on while its own switch is off")
	}
}
