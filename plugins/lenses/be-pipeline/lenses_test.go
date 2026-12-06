package lenses

import (
	"encoding/json"
	"net/http"
	"os"
	"strings"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin/plugintest"
)

func ref(f float64) *float64 { return &f }

func TestSaveAndRemove(t *testing.T) {
	data := &plugintest.Data{}
	send := func(method, body string) int {
		return plugintest.Send(t, ID, func(r *plugin.Router) { addRoutes(r, data) }, method, "/lenses/7artisans-21", body).Code
	}
	if code := send(http.MethodPut, `{"name":" 7Artisans 21mm F1.4 ","focalLength":21,"aperture":1.4,"manualAperture":true}`); code != http.StatusOK {
		t.Fatalf("PUT status %d", code)
	}
	saved, _ := json.Marshal(data.Entry)
	// A manual aperture drops the aperture.
	want := `{"id":"7artisans-21","name":"7Artisans 21mm F1.4","description":"","focalLength":21,"aperture":null,"manualAperture":true}`
	if data.Folder != "lenses" || string(saved) != want {
		t.Errorf("saved %s/%s, want lenses/%s", data.Folder, saved, want)
	}
	if code := send(http.MethodDelete, ""); code != http.StatusOK || !data.Deleted {
		t.Errorf("DELETE status %d, deleted %v", code, data.Deleted)
	}
}

func TestValidRefusesABadLens(t *testing.T) {
	tests := []struct {
		name string
		lens CustomLens
	}{
		{"no name", CustomLens{ID: "a"}},
		{"focal length 0", CustomLens{ID: "a", Name: "A", FocalLength: ref(0)}},
		{"aperture below 0", CustomLens{ID: "a", Name: "A", Aperture: ref(-1)}},
		{"bad ID", CustomLens{ID: "A A", Name: "A"}},
		{"name too long", CustomLens{ID: "a", Name: strings.Repeat("a", maxName+1)}},
	}
	for _, tt := range tests {
		if _, problem := valid(tt.lens); problem == "" || !strings.HasSuffix(problem, ".") {
			t.Errorf("%s: valid() problem = %q, want a sentence saying what's wrong", tt.name, problem)
		}
	}
}

func TestClash(t *testing.T) {
	others := []json.RawMessage{json.RawMessage(`{"id":"7artisans-21","name":"7Artisans 21mm F1.4"}`)}
	if got := clash(json.RawMessage(`{"id":"other","name":"7artisans 21MM f1.4"}`), others); got == "" {
		t.Error("same name, ignoring case: no clash")
	}
	// Saving a lens again under its own name is fine.
	if got := clash(json.RawMessage(`{"id":"7artisans-21","name":"7Artisans 21mm F1.4"}`), others); got != "" {
		t.Errorf("itself: clash %q", got)
	}
}

func TestFieldRules(t *testing.T) {
	rules := fieldRules(map[string][]json.RawMessage{ID: {
		json.RawMessage(`{"id":"ttartisan-50","name":"TTArtisan 50mm","focalLength":50,"aperture":null,"manualAperture":true}`),
		json.RawMessage(`{"id":"helios","name":"Helios 44-2","focalLength":null,"aperture":2,"manualAperture":false}`),
	}})
	set := func(customLens string) string {
		b, _ := json.Marshal(rules(nil, map[string]json.RawMessage{"customLens": json.RawMessage(customLens)}))
		return string(b)
	}
	tests := map[string]string{
		`"ttartisan-50"`: `{"aperture":null,"focalLength":50,"lens":"TTArtisan 50mm","manualAperture":true}`,
		`"helios"`:       `{"aperture":2,"lens":"Helios 44-2","manualAperture":false}`,
		`"removed"`:      `null`,
		`null`:           `null`,
	}
	for lens, want := range tests {
		if got := set(lens); got != want {
			t.Errorf("customLens %s: rules wrote %s, want %s", lens, got, want)
		}
	}
	if fieldRules(map[string][]json.RawMessage{}) != nil {
		t.Error("fieldRules() with no lenses gave rules, want nil")
	}
}

// TestKindsAreInTheScriptsList keeps Kind, PhotosKind and their lines in scripts/data-kinds.json,
// which the "Combine photo data" workflow and `pnpm photos:local` read, the same.
func TestKindsAreInTheScriptsList(t *testing.T) {
	b, err := os.ReadFile("../../../scripts/data-kinds.json")
	if err != nil {
		t.Fatal(err)
	}
	var kinds []struct{ Folder, All, Plugin string }
	if err := json.Unmarshal(b, &kinds); err != nil {
		t.Fatal(err)
	}
	type line = struct{ Folder, All, Plugin string }
	for _, want := range []line{{Kind.Folder, Kind.AllFile, ID}, {PhotosKind.Folder, PhotosKind.AllFile, ID}} {
		found := false
		for _, k := range kinds {
			found = found || k == want
		}
		if !found {
			t.Errorf("scripts/data-kinds.json lists no %s/%s for the %s plugin", want.Folder, want.All, ID)
		}
	}
}
