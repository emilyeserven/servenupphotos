package graphs

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// dotGraph is a preset's graph: a dot for each aperture.
var dotGraph = &Settings{Type: "photos", X: "aperture", Measure: "count", Sort: "group"}

// fakeData keeps what Save or Delete was given.
type fakeData struct {
	folder, id string
	entry      any
	deleted    bool
}

func (f *fakeData) Save(_ context.Context, folder, id string, entry any) (any, error) {
	f.folder, f.id, f.entry = folder, id, entry
	return map[string]bool{"changed": true}, nil
}

func (f *fakeData) Delete(_ context.Context, folder, id string) (any, error) {
	f.folder, f.id, f.deleted = folder, id, true
	return map[string]bool{"changed": true}, nil
}

// send sends body to method /graphs/<id> on a router with data, answering
// its recorder.
func send(t *testing.T, data plugin.Data, method, id, body string) *httptest.ResponseRecorder {
	t.Helper()
	mux := http.NewServeMux()
	(&server{data: data}).addRoutes(plugin.NewRouter(mux, ID, func() bool { return true }))
	rec := httptest.NewRecorder()
	mux.ServeHTTP(rec, httptest.NewRequestWithContext(t.Context(), method, "/graphs/"+id, strings.NewReader(body)))
	return rec
}

// saved is what a save of p kept, as JSON.
func saved(t *testing.T, p Preset) string {
	t.Helper()
	out, problem := valid(p)
	if problem != "" {
		t.Fatalf("valid(%s) = %q", p.ID, problem)
	}
	b, _ := json.Marshal(out)
	return string(b)
}

func TestSave(t *testing.T) {
	data := &fakeData{}
	rec := send(t, data, http.MethodPut, "aperture", `{"id":"x","kind":"preset","name":" Aperture ","order":2,"group":"camera","spotlight":true,"description":" How wide the lens was open. ","graph":{"type":"photos","x":"aperture","measure":"count","sort":"group"}}`)
	if rec.Code != http.StatusOK || data.folder != "graphs" || data.id != "aperture" {
		t.Fatalf("status %d (%s), saved %s/%s; want 200 and graphs/aperture", rec.Code, rec.Body, data.folder, data.id)
	}
	b, _ := json.Marshal(data.entry)
	got := string(b)
	for _, want := range []string{`"id":"aperture"`, `"name":"Aperture"`, `"group":"camera"`, `"x":"aperture"`, `"spotlight":true`, `"description":"How wide the lens was open."`} {
		if !strings.Contains(got, want) {
			t.Errorf("saved %s, want %s in it", got, want)
		}
	}
}

func TestValidKeepsWhatItShould(t *testing.T) {
	ranged := Preset{ID: "mid", Kind: "preset", Name: "Mid", Graph: &Settings{Type: "photos", X: "aperture", Measure: "count", Sort: "group", Ranges: Ranges{XFrom: "f/2", XTo: "f/8", MinPhotos: 5, XBucket: 2}}}
	if got := saved(t, ranged); strings.Contains(got, "description") || !strings.Contains(got, `"xTo":"f/8"`) || !strings.Contains(got, `"minPhotos":5`) || !strings.Contains(got, `"xBucket":2`) || strings.Contains(got, "yBucket") || strings.Contains(got, "hideZeros") {
		t.Errorf("ranges saved as %s, want xTo, minPhotos and xBucket only, and no description", got)
	}
	heatmap := Preset{ID: "months", Kind: "preset", Name: "Months", Graph: &Settings{Type: "heatmap", X: "month", Y: "year", Measure: "count", Sort: "group"}}
	if got := saved(t, heatmap); !strings.Contains(got, `"type":"heatmap"`) {
		t.Errorf("heatmap saved as %s", got)
	}
	group := Preset{ID: "time", Kind: "group", Name: "Time", Group: "camera", Graph: dotGraph, Spotlight: true, Description: "Times"}
	if got := saved(t, group); strings.Contains(got, "graph") || strings.Contains(got, "camera") || strings.Contains(got, "spotlight") || strings.Contains(got, "description") {
		t.Errorf("a group keeps no graph, group, spotlight or description: %s", got)
	}
}

func TestSaveRefusesABadPreset(t *testing.T) {
	tests := []struct {
		name   string
		preset Preset
	}{
		{"no name", Preset{ID: "a", Kind: "preset", Graph: dotGraph}},
		{"long description", Preset{ID: "a", Kind: "preset", Name: "A", Description: strings.Repeat("a", 201), Graph: dotGraph}},
		{"no graph", Preset{ID: "a", Kind: "preset", Name: "A"}},
		{"odd kind", Preset{ID: "a", Kind: "folder", Name: "A"}},
		{"odd type", Preset{ID: "a", Kind: "preset", Name: "A", Graph: &Settings{Type: "radar", X: "iso", Measure: "count", Sort: "group"}}},
		{"own group", Preset{ID: "a", Kind: "preset", Name: "A", Group: "a", Graph: dotGraph}},
		{"bad ID", Preset{ID: "A A", Kind: "group", Name: "A"}},
		{"negative bucket", Preset{ID: "a", Kind: "preset", Name: "A", Graph: &Settings{Type: "photos", X: "iso", Measure: "count", Sort: "group", Ranges: Ranges{XBucket: -1}}}},
		{"negative width", Preset{ID: "a", Kind: "preset", Name: "A", Graph: &Settings{Type: "photos", X: "iso", Measure: "count", Sort: "group", Ranges: Ranges{YWidth: -1}}}},
		{"y starts above its end", Preset{ID: "a", Kind: "preset", Name: "A", Graph: &Settings{Type: "photos", X: "iso", Measure: "count", Sort: "group", Ranges: Ranges{YMin: num(10), YMax: num(2)}}}},
	}
	for _, tt := range tests {
		if _, problem := valid(tt.preset); problem == "" || !strings.HasSuffix(problem, ".") {
			t.Errorf("%s: valid() problem = %q, want a sentence saying what's wrong", tt.name, problem)
		}
	}
	if rec := send(t, &fakeData{}, http.MethodPut, "a", `{"kind":"preset","name":""}`); rec.Code != http.StatusBadRequest {
		t.Errorf("PUT /graphs/a with no name: status %d, want 400", rec.Code)
	}
}

// The saved files: a group with a preset in it.
var (
	cameraGroup = json.RawMessage(`{"id":"camera","kind":"group","name":"Camera settings","order":1}`)
	aperture    = json.RawMessage(`{"id":"aperture","kind":"preset","name":"Aperture","order":1,"group":"camera","graph":{"type":"photos","x":"aperture","measure":"count","sort":"group"}}`)
)

func TestClash(t *testing.T) {
	others := []json.RawMessage{cameraGroup, json.RawMessage(`not json`)}
	if got := clash(json.RawMessage(`{"id":"a","kind":"preset","name":"A","group":"camera"}`), others); got != "" {
		t.Errorf("clash() in a saved group = %q, want none", got)
	}
	if got := clash(json.RawMessage(`{"id":"a","kind":"preset","name":"A","group":"lenses"}`), others); !strings.Contains(got, `no preset group with the ID "lenses"`) {
		t.Errorf("clash() in a missing group = %q, want it named", got)
	}
	// A group with presets in it can't be made a preset.
	if got := clash(json.RawMessage(`{"id":"camera","kind":"preset","name":"Camera"}`), []json.RawMessage{aperture}); !strings.Contains(got, `"Aperture" is still in this group`) {
		t.Errorf("clash() making a used group a preset = %q, want Aperture named", got)
	}
	if got := clash(json.RawMessage(`{"id":"camera","kind":"group","name":"Camera"}`), []json.RawMessage{aperture}); got != "" {
		t.Errorf("clash() saving a group again = %q, want none", got)
	}
}

func TestInUse(t *testing.T) {
	if got := inUse("camera", []json.RawMessage{aperture}); !strings.Contains(got, `"Aperture" is still in this group`) {
		t.Errorf("inUse(camera) = %q, want Aperture named", got)
	}
	if got := inUse("camera", []json.RawMessage{cameraGroup}); got != "" {
		t.Errorf("inUse(empty group) = %q, want none", got)
	}
}

func TestDelete(t *testing.T) {
	data := &fakeData{}
	rec := send(t, data, http.MethodDelete, "camera", "")
	if rec.Code != http.StatusOK || !data.deleted || data.folder != "graphs" || data.id != "camera" {
		t.Errorf("status %d, deleted %v %s/%s; want graphs/camera removed", rec.Code, data.deleted, data.folder, data.id)
	}
}

// num is a y axis end for a test preset.
func num(v float64) *float64 { return &v }

// TestKindIsInTheScriptsList keeps Kind and its entry in
// scripts/data-kinds.json, which the "Combine photo data" workflow and
// `pnpm photos:local` read, the same.
func TestKindIsInTheScriptsList(t *testing.T) {
	b, err := os.ReadFile("../../../scripts/data-kinds.json")
	if err != nil {
		t.Fatal(err)
	}
	var listed []struct{ Folder, All, Plugin string }
	if err := json.Unmarshal(b, &listed); err != nil {
		t.Fatal(err)
	}
	for _, k := range listed {
		if k.Plugin == ID && k.Folder == Kind.Folder && k.All == Kind.AllFile {
			return
		}
	}
	t.Errorf("scripts/data-kinds.json has no %s %s for the %s plugin", Kind.Folder, Kind.AllFile, ID)
}
