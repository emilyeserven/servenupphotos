package likes

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"
	"time"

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

// send sends body to method /likes/<id> on a router with data, answering
// its recorder.
func send(t *testing.T, data plugin.Data, method, id, body string) *httptest.ResponseRecorder {
	t.Helper()
	mux := http.NewServeMux()
	now := func() time.Time { return time.Date(2026, 11, 3, 3, 32, 11, 0, time.FixedZone("EST", -5*3600)) }
	(&server{data: data, now: now}).addRoutes(plugin.NewRouter(mux, ID, func() bool { return true }))
	rec := httptest.NewRecorder()
	mux.ServeHTTP(rec, httptest.NewRequestWithContext(t.Context(), method, "/likes/"+id, strings.NewReader(body)))
	return rec
}

func TestSave(t *testing.T) {
	data := &fakeData{}
	rec := send(t, data, http.MethodPut, "jane", `{"id":"x","name":" Jane ","photos":[40,3,12,3]}`)
	if rec.Code != http.StatusOK || data.folder != "likes" || data.id != "jane" {
		t.Fatalf("status %d (%s), saved %s/%s; want 200 and likes/jane", rec.Code, rec.Body, data.folder, data.id)
	}
	// The path's ID wins, the name is trimmed, the photos are sorted once
	// each, and it's stamped in UTC.
	saved, _ := json.Marshal(data.entry)
	want := `{"id":"jane","name":"Jane","photos":[3,12,40],"importedAt":"2026-11-03T08:32:11Z"}`
	if string(saved) != want {
		t.Errorf("saved %s, want %s", saved, want)
	}
	if send(t, data, http.MethodPut, "sam", `{"name":"Sam"}`); !strings.Contains(mustJSON(data.entry), `"photos":[]`) {
		t.Errorf("an empty list saved %s, want an empty photo list", mustJSON(data.entry))
	}
}

// mustJSON is v as JSON.
func mustJSON(v any) string {
	b, _ := json.Marshal(v)
	return string(b)
}

func TestSaveRefusesABadList(t *testing.T) {
	tests := []struct {
		name   string
		viewer Viewer
	}{
		{"no name", Viewer{ID: "a", Photos: []int{1}}},
		{"bad ID", Viewer{ID: "A A", Name: "A"}},
		{"zero", Viewer{ID: "a", Name: "A", Photos: []int{0, 4}}},
		{"too many", Viewer{ID: "a", Name: "A", Photos: manyPhotos(maxPhotos + 1)}},
		{"long name", Viewer{ID: "a", Name: strings.Repeat("a", maxName+1)}},
	}
	for _, tt := range tests {
		if _, problem := valid(tt.viewer); problem == "" || !strings.HasSuffix(problem, ".") {
			t.Errorf("%s: valid() problem = %q, want a sentence saying what's wrong", tt.name, problem)
		}
	}
	if rec := send(t, &fakeData{}, http.MethodPut, "a", `{"name":""}`); rec.Code != http.StatusBadRequest {
		t.Errorf("PUT /likes/a with no name: status %d, want 400", rec.Code)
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
	if rec := send(t, data, http.MethodDelete, "jane", ""); rec.Code != http.StatusOK || !data.deleted || data.folder != "likes" || data.id != "jane" {
		t.Errorf("DELETE /likes/jane: status %d, deleted %v %s/%s; want 200 and likes/jane", rec.Code, data.deleted, data.folder, data.id)
	}
	data = &fakeData{}
	if rec := send(t, data, http.MethodDelete, "Not%20An%20ID", ""); rec.Code != http.StatusBadRequest || data.deleted {
		t.Errorf("DELETE with a bad ID: status %d, deleted %v; want 400 and nothing removed", rec.Code, data.deleted)
	}
}

func TestWithoutPhoto(t *testing.T) {
	entry := json.RawMessage(`{"id":"sam","name":"Sam","photos":[1,2],"importedAt":""}`)
	cleaned, changed := withoutPhoto(entry, plugin.DeletedPhoto{File: "p/a.json", ID: 1})
	if v := cleaned.(Viewer); !changed || len(v.Photos) != 1 || v.Photos[0] != 2 {
		t.Errorf("withoutPhoto(1) = %+v, %v; want only 2 left", cleaned, changed)
	}
	if _, changed := withoutPhoto(entry, plugin.DeletedPhoto{File: "p/c.json", ID: 3}); changed {
		t.Error("withoutPhoto(3) changed the list, which doesn't have it")
	}
	if _, changed := withoutPhoto(entry, plugin.DeletedPhoto{File: "p/d.json"}); changed {
		t.Error("withoutPhoto of a photo with no ID changed the list")
	}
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
