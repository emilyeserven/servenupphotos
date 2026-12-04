package bio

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

// portrait is a self-portrait with both links and a size.
func portrait(image string) *Portrait {
	return &Portrait{Image: image, Small: image + "-small", Width: 1800, Height: 1200, Alt: " Me "}
}

// fakeData keeps what Save was given.
type fakeData struct {
	folder, id string
	entry      any
}

func (f *fakeData) List(context.Context, string) ([]json.RawMessage, error) {
	return nil, nil
}

func (f *fakeData) Save(_ context.Context, folder, id string, entry any) (any, error) {
	f.folder, f.id, f.entry = folder, id, entry
	return map[string]bool{"changed": true}, nil
}

func (f *fakeData) Delete(context.Context, string, string) (any, error) {
	return nil, nil
}

// put sends body to PUT /bio/<id> on a router with data, answering its
// recorder.
func put(t *testing.T, data plugin.Data, id, body string) *httptest.ResponseRecorder {
	t.Helper()
	mux := http.NewServeMux()
	(&server{data: data}).addRoutes(plugin.NewRouter(mux, ID, func() bool { return true }))
	rec := httptest.NewRecorder()
	mux.ServeHTTP(rec, httptest.NewRequestWithContext(t.Context(), http.MethodPut, "/bio/"+id, strings.NewReader(body)))
	return rec
}

func TestSave(t *testing.T) {
	data := &fakeData{}
	rec := put(t, data, "bio", `{"id":"x","text":"# Hi\n\nI take photos.","photos":[`+
		`{"portrait":{"image":"https://cdn.example/bio/a.webp","small":"https://cdn.example/bio/a-small.webp","width":1800,"height":1200,"alt":" Me "}},`+
		`{"photo":" apps/portfolio/src/data/photos/A.json "}]}`)
	if rec.Code != http.StatusOK || data.folder != "bio" || data.id != "bio" {
		t.Fatalf("status %d (%s), saved %s/%s; want 200 and bio/bio", rec.Code, rec.Body, data.folder, data.id)
	}
	// The path's ID wins, the self-portrait stays first, and its alt text and
	// the photo's path are trimmed.
	saved, _ := json.Marshal(data.entry)
	for _, want := range []string{`"alt":"Me"`, `"photo":"apps/portfolio/src/data/photos/A.json"`} {
		if !strings.Contains(string(saved), want) {
			t.Errorf("saved %s, want %s in it", saved, want)
		}
	}
	if strings.Index(string(saved), "a.webp") > strings.Index(string(saved), "A.json") {
		t.Errorf("saved %s, want the photos in the order given", saved)
	}
}

func TestSaveRefusesABadBio(t *testing.T) {
	tests := []struct {
		name string
		bio  Bio
	}{
		{"another id", Bio{ID: "about"}},
		{"too long", Bio{ID: "bio", Text: strings.Repeat("a", maxText+1)}},
		{"neither", Bio{ID: "bio", Photos: []Photo{{}}}},
		{"both", Bio{ID: "bio", Photos: []Photo{{Photo: "a.json", Portrait: portrait("https://cdn.example/a.webp")}}}},
		{"no links", Bio{ID: "bio", Photos: []Photo{{Portrait: &Portrait{Width: 1, Height: 1}}}}},
		{"no size", Bio{ID: "bio", Photos: []Photo{{Portrait: &Portrait{Image: "https://a", Small: "https://b"}}}}},
		{"twice", Bio{ID: "bio", Photos: []Photo{{Photo: "a.json"}, {Photo: "a.json"}}}},
	}
	for _, tt := range tests {
		if _, problem := valid(tt.bio); problem == "" || !strings.HasSuffix(problem, ".") {
			t.Errorf("%s: valid() problem = %q, want a sentence saying what's wrong", tt.name, problem)
		}
	}
	if rec := put(t, &fakeData{}, "about", `{"id":"about","text":"","photos":[]}`); rec.Code != http.StatusBadRequest {
		t.Errorf("PUT /bio/about status %d, want 400", rec.Code)
	}
}

func TestWithoutPhoto(t *testing.T) {
	entry := json.RawMessage(`{"id":"bio","text":"","photos":[{"photo":"p/a.json"},{"photo":"p/b.json"}]}`)
	cleaned, changed := withoutPhoto(entry, plugin.DeletedPhoto{File: "p/a.json", ID: 1})
	if b := cleaned.(Bio); !changed || len(b.Photos) != 1 || b.Photos[0].Photo != "p/b.json" {
		t.Errorf("withoutPhoto(a.json) = %+v, %v; want only b.json left", cleaned, changed)
	}
	if _, changed := withoutPhoto(entry, plugin.DeletedPhoto{File: "p/c.json"}); changed {
		t.Error("withoutPhoto(c.json) changed the bio, which doesn't have it")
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
