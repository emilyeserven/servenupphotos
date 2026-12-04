package printing

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// memSettings is a plugin.SettingsStore kept in memory, for tests.
type memSettings struct {
	mu  sync.Mutex
	raw []byte
}

func (m *memSettings) Read(into any) error {
	m.mu.Lock()
	defer m.mu.Unlock()
	if m.raw == nil {
		return nil
	}
	return json.Unmarshal(m.raw, into)
}

func (m *memSettings) Update(into any, edit func() bool) error {
	m.mu.Lock()
	defer m.mu.Unlock()
	if m.raw != nil {
		if err := json.Unmarshal(m.raw, into); err != nil {
			return err
		}
	}
	if !edit() {
		return nil
	}
	b, err := json.Marshal(into)
	m.raw = b
	return err
}

func testRoutes() http.Handler {
	s := &server{settings: &memSettings{}}
	mux := http.NewServeMux()
	s.addRoutes(plugin.NewRouter(mux, ID, func() bool { return true }))
	return mux
}

func call(t *testing.T, h http.Handler, method, body string) (int, presetsBody, string) {
	t.Helper()
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequestWithContext(t.Context(), method, "/printing/presets", strings.NewReader(body)))
	var got presetsBody
	_ = json.Unmarshal(rec.Body.Bytes(), &got)
	return rec.Code, got, rec.Body.String()
}

func TestPresetsStartEmpty(t *testing.T) {
	code, got, _ := call(t, testRoutes(), http.MethodGet, "")
	if code != http.StatusOK || got.Presets != nil {
		t.Fatalf("GET = %d %+v, want 200 with no presets", code, got)
	}
}

func TestSavePresetsKeepsThemTrimmed(t *testing.T) {
	h := testRoutes()
	code, _, raw := call(t, h, http.MethodPut, `{"presets":[{"label":" Postcard ","width":4,"height":6,"unit":"in"},{"label":"A4","width":21,"height":29.7,"unit":"cm"}]}`)
	if code != http.StatusOK {
		t.Fatalf("PUT = %d (%s)", code, raw)
	}
	_, got, _ := call(t, h, http.MethodGet, "")
	want := []Preset{{"Postcard", 4, 6, "in"}, {"A4", 21, 29.7, "cm"}}
	if len(got.Presets) != 2 || got.Presets[0] != want[0] || got.Presets[1] != want[1] {
		t.Fatalf("GET presets = %+v, want %+v", got.Presets, want)
	}
}

func TestSavingNoPresetsGoesBackToThePagesList(t *testing.T) {
	h := testRoutes()
	call(t, h, http.MethodPut, `{"presets":[{"label":"Postcard","width":4,"height":6,"unit":"in"}]}`)
	if code, _, raw := call(t, h, http.MethodPut, `{"presets":[]}`); code != http.StatusOK {
		t.Fatalf("PUT [] = %d (%s)", code, raw)
	}
	if _, got, _ := call(t, h, http.MethodGet, ""); got.Presets != nil {
		t.Fatalf("GET presets = %+v, want none", got.Presets)
	}
}

func TestSavePresetsRefusesBadOnes(t *testing.T) {
	for name, body := range map[string]string{
		"no name":   `{"presets":[{"label":" ","width":4,"height":6,"unit":"in"}]}`,
		"bad unit":  `{"presets":[{"label":"A","width":4,"height":6,"unit":"mm"}]}`,
		"zero side": `{"presets":[{"label":"A","width":0,"height":6,"unit":"in"}]}`,
		"too big":   `{"presets":[{"label":"A","width":4,"height":6000,"unit":"in"}]}`,
		"same name": `{"presets":[{"label":"A","width":4,"height":6,"unit":"in"},{"label":"A","width":5,"height":7,"unit":"in"}]}`,
	} {
		t.Run(name, func(t *testing.T) {
			if code, _, raw := call(t, testRoutes(), http.MethodPut, body); code != http.StatusBadRequest {
				t.Fatalf("PUT = %d (%s), want 400", code, raw)
			}
		})
	}
}
