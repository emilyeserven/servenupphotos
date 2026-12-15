package httpapi

import (
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"strings"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

func TestLLMRoutesAreRefusedWhileTheSwitchIsOff(t *testing.T) {
	store := settings.NewStore(filepath.Join(t.TempDir(), "settings.json"))
	router := NewRouter(nil, store)
	do := func(method, target, body string) *httptest.ResponseRecorder {
		t.Helper()
		rec := httptest.NewRecorder()
		router.ServeHTTP(rec, httptest.NewRequestWithContext(t.Context(), method, target, strings.NewReader(body)))
		return rec
	}

	// On by default: the route runs (and fails only for want of GitHub).
	if rec := do(http.MethodPost, "/data/alt-text/preview", `{}`); rec.Code == http.StatusForbidden {
		t.Fatalf("LLM on by default: alt text preview answered 403: %s", rec.Body)
	}

	rec := do(http.MethodPut, "/settings/llm", `{"enabled":false}`)
	if rec.Code != http.StatusOK || !strings.Contains(rec.Body.String(), `"llm":{"enabled":false}`) {
		t.Fatalf("PUT /settings/llm: status %d, body %s; want the switch off", rec.Code, rec.Body)
	}
	for _, route := range []string{"/data/alt-text/pick", "/data/alt-text/preview", "/data/alt-text", "/photos/bucket/contact-sheets"} {
		rec := do(http.MethodPost, route, `{}`)
		if rec.Code != http.StatusForbidden || !strings.Contains(rec.Body.String(), "LLM features are off") {
			t.Errorf("POST %s with LLM off: status %d, body %s; want 403", route, rec.Code, rec.Body)
		}
	}
	// Saving reviewed albums isn't an LLM feature: Shared Likes saves through it too.
	if rec := do(http.MethodPost, "/data/album-suggestions", `{}`); rec.Code == http.StatusForbidden {
		t.Errorf("POST /data/album-suggestions with LLM off: answered 403: %s", rec.Body)
	}
	// A route that isn't an LLM feature still answers.
	if rec := do(http.MethodGet, "/settings", ""); rec.Code != http.StatusOK {
		t.Errorf("GET /settings with LLM off: status %d", rec.Code)
	}
}

func TestPluginsThatNeedLLMAreOffWhileTheSwitchIsOff(t *testing.T) {
	store := settings.NewStore(filepath.Join(t.TempDir(), "settings.json"))
	agent := plugin.Plugin{ID: "agent", OnByDefault: true, NeedsLLM: true}
	plain := plugin.Plugin{ID: "plain", OnByDefault: true}
	if !pluginOn(store)(agent) || !pluginOn(store)(plain) {
		t.Fatal("plugins on by default are off with the LLM features on")
	}
	off := false
	if _, err := store.UpdateLLM(settings.LLMUpdate{Enabled: &off}); err != nil {
		t.Fatal(err)
	}
	if pluginOn(store)(agent) {
		t.Error("a plugin that needs LLM features is on while they're off")
	}
	if !pluginOn(store)(plain) {
		t.Error("a plugin that doesn't need LLM features went off with them")
	}
	if info := infoOf(store, agent); info.Enabled || !info.SwitchedOn || !info.NeedsLLM {
		t.Errorf("infoOf(agent) = %+v; want switched on, not enabled, needsLlm", info)
	}
}
