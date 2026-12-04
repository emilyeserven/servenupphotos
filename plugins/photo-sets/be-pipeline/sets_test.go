package photosets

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

// fakeData keeps what Save or Delete was given.
type fakeData struct {
	folder, id string
	entry      any
	deleted    bool
}

func (f *fakeData) List(context.Context, string) ([]json.RawMessage, error) {
	return nil, nil
}

func (f *fakeData) Save(_ context.Context, folder, id string, entry any) (any, error) {
	f.folder, f.id, f.entry = folder, id, entry
	return map[string]bool{"changed": true}, nil
}

func (f *fakeData) Delete(_ context.Context, folder, id string) (any, error) {
	f.folder, f.id, f.deleted = folder, id, true
	return map[string]bool{"changed": true}, nil
}

// send sends body to method /photo-sets/<id> on a router with data,
// answering its recorder.
func send(t *testing.T, data plugin.Data, method, id, body string) *httptest.ResponseRecorder {
	t.Helper()
	mux := http.NewServeMux()
	(&server{data: data}).addRoutes(plugin.NewRouter(mux, ID, func() bool { return true }))
	rec := httptest.NewRecorder()
	mux.ServeHTTP(rec, httptest.NewRequestWithContext(t.Context(), method, "/photo-sets/"+id, strings.NewReader(body)))
	return rec
}

func TestSave(t *testing.T) {
	data := &fakeData{}
	rec := send(t, data, http.MethodPut, "market", `{"id":"x","name":" Night market ","photos":[3,4,3]}`)
	if rec.Code != http.StatusOK || data.folder != "photo-sets" || data.id != "market" {
		t.Fatalf("status %d (%s), saved %s/%s; want 200 and photo-sets/market", rec.Code, rec.Body, data.folder, data.id)
	}
	// The path's ID wins, the name is trimmed and each photo is listed once.
	saved, _ := json.Marshal(data.entry)
	if want := `{"id":"market","name":"Night market","photos":[3,4]}`; string(saved) != want {
		t.Errorf("saved %s, want %s", saved, want)
	}
}

func TestSaveRefusesABadSet(t *testing.T) {
	tests := []struct {
		name string
		set  Set
	}{
		{"bad ID", Set{ID: "Market!", Name: "Market"}},
		{"no name", Set{ID: "market"}},
		{"long name", Set{ID: "market", Name: strings.Repeat("a", maxName+1)}},
		{"bad photo", Set{ID: "market", Name: "Market", Photos: []int{0}}},
		{"too many", Set{ID: "market", Name: "Market", Photos: manyPhotos(maxPhotos + 1)}},
	}
	for _, tt := range tests {
		if _, problem := valid(tt.set); problem == "" || !strings.HasSuffix(problem, ".") {
			t.Errorf("%s: valid() problem = %q, want a sentence saying what's wrong", tt.name, problem)
		}
	}
	if rec := send(t, &fakeData{}, http.MethodPut, "market", `{"name":""}`); rec.Code != http.StatusBadRequest {
		t.Errorf("PUT /photo-sets/market with no name: status %d, want 400", rec.Code)
	}
}

// manyPhotos is the photo IDs 1 to n.
func manyPhotos(n int) []int {
	out := make([]int, n)
	for i := range out {
		out[i] = i + 1
	}
	return out
}

func TestDelete(t *testing.T) {
	data := &fakeData{}
	rec := send(t, data, http.MethodDelete, "market", "")
	if rec.Code != http.StatusOK || !data.deleted || data.folder != "photo-sets" || data.id != "market" {
		t.Errorf("status %d, deleted %v %s/%s; want photo-sets/market removed", rec.Code, data.deleted, data.folder, data.id)
	}
}

func TestClash(t *testing.T) {
	others := []json.RawMessage{
		json.RawMessage(`{"id":"palace","name":"Palace","photos":[7]}`),
		json.RawMessage(`not json`),
	}
	if got := clash(json.RawMessage(`{"id":"market","name":"Market","photos":[3,7]}`), others); !strings.Contains(got, `Photo 7 is already in the set "Palace"`) {
		t.Errorf("clash() = %q, want photo 7 named as in Palace", got)
	}
	if got := clash(json.RawMessage(`{"id":"market","name":"Market","photos":[3,4]}`), others); got != "" {
		t.Errorf("clash() = %q, want none", got)
	}
	// Saving a set again with its own photos is fine.
	if got := clash(json.RawMessage(`{"id":"palace","name":"Palace","photos":[7,8]}`), others); got != "" {
		t.Errorf("clash() on the set itself = %q, want none", got)
	}
}

func TestWithoutPhoto(t *testing.T) {
	entry := json.RawMessage(`{"id":"market","name":"Market","photos":[3,7,9]}`)
	cleaned, changed := withoutPhoto(entry, plugin.DeletedPhoto{ID: 7})
	if !changed || mustJSON(cleaned) != `{"id":"market","name":"Market","photos":[3,9]}` {
		t.Errorf("withoutPhoto(7) = %s, %v; want 7 taken out", mustJSON(cleaned), changed)
	}
	if _, changed := withoutPhoto(entry, plugin.DeletedPhoto{ID: 5}); changed {
		t.Error("withoutPhoto(5) changed a set without photo 5")
	}
}

// mustJSON is v as JSON.
func mustJSON(v any) string {
	b, _ := json.Marshal(v)
	return string(b)
}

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
