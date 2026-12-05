package cameraoverrides

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin/plugintest"
)

// request sends body to method path on the plugin's routes with data, answering its recorder.
func request(t *testing.T, data plugin.Data, method, path, body string) *httptest.ResponseRecorder {
	t.Helper()
	return plugintest.Serve(t, ID, (&server{data: data}).addRoutes, method, path, body)
}

const xt5 = `{"id":"x-t5","camera":"X-T5","rules":[
  {"when":null,"set":{"camera":"Fujifilm X-T5"}},
  {"when":{"field":"lens","value":"21.0 mm"},"set":{"lens":"7Artisans 21mm","aperture":1.4}}
]}`

const xf23 = `{"id":"xf23mmf1-4-r","lens":"XF23mmF1.4 R","rules":[
  {"when":null,"set":{"lens":"Fujinon XF 23mm F1.4 R","aperture":2}},
  {"when":{"field":"camera","value":"X-E4"},"set":{"iso":400}}
]}`

// photo is a photo's EXIF values as the host hands them to the rules: each field as JSON.
func photo(fields map[string]string) map[string]json.RawMessage {
	out := map[string]json.RawMessage{}
	for _, f := range plugin.ExifFields {
		out[f] = json.RawMessage("null")
	}
	for k, v := range fields {
		out[k] = json.RawMessage(v)
	}
	return out
}

// set is what rules write over the photo, as compact JSON by field.
func set(rules func(map[string]json.RawMessage) map[string]json.RawMessage, fields map[string]string) string {
	b, _ := json.Marshal(rules(photo(fields)))
	return string(b)
}

func TestFieldRules(t *testing.T) {
	rules := fieldRules(map[string][]json.RawMessage{ID: {json.RawMessage(xt5)}})
	if got := set(rules, map[string]string{"camera": `"X-T5"`, "lens": `"21.0 mm"`}); got != `{"aperture":1.4,"camera":"Fujifilm X-T5","lens":"7Artisans 21mm"}` {
		t.Errorf("X-T5 with 21.0 mm = %s", got)
	}
	if got := set(rules, map[string]string{"camera": `"X-T5"`, "lens": `"XF35mmF1.4 R"`}); got != `{"camera":"Fujifilm X-T5"}` {
		t.Errorf("X-T5 with another lens = %s", got)
	}
	if got := set(rules, map[string]string{"camera": `"Canon EOS 80D"`}); got != `{}` {
		t.Errorf("another camera = %s", got)
	}
	if fieldRules(map[string][]json.RawMessage{}) != nil {
		t.Error("fieldRules() with no overrides gave rules, want nil")
	}
}

func TestLensRulesComeBeforeTheCamera(t *testing.T) {
	camera := `{"id":"x-t5","camera":"X-T5","rules":[{"when":{"field":"lens","value":"XF23mmF1.4 R"},"set":{"aperture":1.4}}]}`
	rules := fieldRules(map[string][]json.RawMessage{
		CameraKind.Folder: {json.RawMessage(camera)},
		LensKind.Folder:   {json.RawMessage(xf23)},
	})
	// The camera's aperture wins over the lens's; the rule limited to the X-E4 is left out.
	if got := set(rules, map[string]string{"camera": `"X-T5"`, "lens": `"XF23mmF1.4 R"`}); got != `{"aperture":1.4,"lens":"Fujinon XF 23mm F1.4 R"}` {
		t.Errorf("X-T5 = %s", got)
	}
	if got := set(rules, map[string]string{"camera": `"X-E4"`, "lens": `"XF23mmF1.4 R"`}); got != `{"aperture":2,"iso":400,"lens":"Fujinon XF 23mm F1.4 R"}` {
		t.Errorf("X-E4 = %s", got)
	}
}

func TestSave(t *testing.T) {
	data := &plugintest.Data{}
	body := strings.Replace(xt5, `"X-T5"`, `" X-T5 "`, 1)
	rec := request(t, data, http.MethodPut, "/camera-overrides/cameras/x-t5", body)
	if rec.Code != http.StatusOK || data.Folder != "camera-overrides" || data.ID != "x-t5" {
		t.Fatalf("status %d (%s), saved %s/%s; want 200 and camera-overrides/x-t5", rec.Code, rec.Body, data.Folder, data.ID)
	}
	if saved := mustJSON(data.Entry); !strings.Contains(saved, `"camera":"X-T5"`) || strings.Contains(saved, `"lens":"XF`) {
		t.Errorf("saved %s, want the camera trimmed", saved)
	}
	rec = request(t, data, http.MethodPut, "/camera-overrides/lenses/xf23mmf1-4-r", xf23)
	if rec.Code != http.StatusOK || data.Folder != "camera-overrides-lenses" {
		t.Errorf("lens: status %d (%s), saved in %s", rec.Code, rec.Body, data.Folder)
	}
	if rec := request(t, data, http.MethodDelete, "/camera-overrides/lenses/xf23mmf1-4-r", ""); rec.Code != http.StatusOK || !data.Deleted {
		t.Errorf("DELETE: status %d, deleted %v", rec.Code, data.Deleted)
	}
}

// mustJSON is v as JSON.
func mustJSON(v any) string {
	b, _ := json.Marshal(v)
	return string(b)
}

func TestSaveRefusesABadOverride(t *testing.T) {
	tests := []struct {
		name     string
		override Override
	}{
		{"no camera", Override{ID: "a"}},
		{"bad ID", Override{ID: "A A", Camera: "A"}},
		{"unknown field", Override{ID: "a", Camera: "A", Rules: []Rule{{Set: map[string]json.RawMessage{"title": json.RawMessage(`"x"`)}}}}},
		{"wrong type", Override{ID: "a", Camera: "A", Rules: []Rule{{Set: map[string]json.RawMessage{"iso": json.RawMessage(`"high"`)}}}}},
		{"nothing set", Override{ID: "a", Camera: "A", Rules: []Rule{{}}}},
	}
	for _, tt := range tests {
		if _, problem := valid(tt.override, "camera"); problem == "" || !strings.HasSuffix(problem, ".") {
			t.Errorf("%s: valid() problem = %q, want a sentence saying what's wrong", tt.name, problem)
		}
	}
	if rec := request(t, &plugintest.Data{}, http.MethodPut, "/camera-overrides/lenses/a", `{"camera":"X-T5"}`); rec.Code != http.StatusBadRequest {
		t.Errorf("a lens override with no lens: status %d, want 400", rec.Code)
	}
}

func TestClash(t *testing.T) {
	others := []json.RawMessage{json.RawMessage(xt5)}
	if msg := CameraKind.Clash(json.RawMessage(`{"id":"other","camera":"X-T5"}`), others); !strings.Contains(msg, "x-t5") {
		t.Errorf("another override for the X-T5: Clash() = %q, want it refused", msg)
	}
	if msg := CameraKind.Clash(json.RawMessage(xt5), others); msg != "" {
		t.Errorf("saving the X-T5's own override: Clash() = %q, want none", msg)
	}
	if msg := LensKind.Clash(json.RawMessage(`{"id":"b","lens":"XF23mmF1.4 R"}`), []json.RawMessage{json.RawMessage(xf23)}); msg == "" {
		t.Error("another override for the lens: Clash() passed, want it refused")
	}
}

// TestKindsAreInTheScriptsList checks that scripts/data-kinds.json lists both of the plugin's
// kinds, for the "Combine photo data" workflow and `pnpm photos:local`.
func TestKindsAreInTheScriptsList(t *testing.T) {
	b, err := os.ReadFile("../../../scripts/data-kinds.json")
	if err != nil {
		t.Fatal(err)
	}
	var all []struct{ Folder, All, Plugin string }
	if err := json.Unmarshal(b, &all); err != nil {
		t.Fatal(err)
	}
	for _, kind := range []plugin.DataKind{CameraKind, LensKind} {
		found := false
		for _, k := range all {
			found = found || (k.Folder == kind.Folder && k.All == kind.AllFile && k.Plugin == ID)
		}
		if !found {
			t.Errorf("scripts/data-kinds.json doesn't list %s/%s for the plugin %q", kind.Folder, kind.AllFile, ID)
		}
	}
}
