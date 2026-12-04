package gearphotos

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

// fakeData keeps what Save or Delete was given and lists saved.
type fakeData struct {
	saved      []json.RawMessage
	folder, id string
	entry      any
	deleted    bool
}

func (f *fakeData) List(context.Context, string) ([]json.RawMessage, error) {
	return f.saved, nil
}

func (f *fakeData) Save(_ context.Context, folder, id string, entry any) (any, error) {
	f.folder, f.id, f.entry = folder, id, entry
	return map[string]bool{"changed": true}, nil
}

func (f *fakeData) Delete(_ context.Context, folder, id string) (any, error) {
	f.folder, f.id, f.deleted = folder, id, true
	return map[string]bool{"changed": true}, nil
}

// fakePictures keeps what Crop was asked for, and answers uploads with a
// fixed original.
type fakePictures struct {
	original, folder string
	crop             plugin.Crop
	size             plugin.CropSize
}

func (f *fakePictures) Upload(context.Context, http.ResponseWriter, *http.Request, string, []plugin.PictureSize) (plugin.Picture, bool) {
	return plugin.Picture{}, false
}

func (f *fakePictures) UploadOriginal(_ context.Context, _ http.ResponseWriter, _ *http.Request, folder string) (plugin.Original, bool) {
	f.folder = folder
	return plugin.Original{Key: folder + "/originals/a.png", URL: "https://cdn.example/" + folder + "/originals/a.png", Width: 4, Height: 3}, true
}

func (f *fakePictures) Crop(_ context.Context, _ http.ResponseWriter, original, folder string, crop plugin.Crop, size plugin.CropSize) (plugin.Cropped, bool) {
	f.original, f.folder, f.crop, f.size = original, folder, crop, size
	return plugin.Cropped{Key: folder + "/b.webp", URL: "https://cdn.example/" + folder + "/b.webp"}, true
}

// send sends body to method path on a router with data and pictures,
// answering its recorder.
func send(t *testing.T, data plugin.Data, pictures plugin.Pictures, method, path, body string) *httptest.ResponseRecorder {
	t.Helper()
	mux := http.NewServeMux()
	(&server{data: data, pictures: pictures}).addRoutes(plugin.NewRouter(mux, ID, func() bool { return true }))
	rec := httptest.NewRecorder()
	mux.ServeHTTP(rec, httptest.NewRequestWithContext(t.Context(), method, path, strings.NewReader(body)))
	return rec
}

func TestSave(t *testing.T) {
	data := &fakeData{}
	rec := send(t, data, nil, http.MethodPut, "/gear-photos/x-t5",
		`{"id":"other","kind":"camera","name":" Fujifilm X-T5 ","image":"https://cdn.example/gear-photos/b.webp","original":"https://cdn.example/gear-photos/originals/a.png","crop":{"x":0,"y":0,"width":1,"height":1,"fill":"white"},"description":" My main camera "}`)
	if rec.Code != http.StatusOK || data.folder != "gear-photos" || data.id != "x-t5" {
		t.Fatalf("status %d (%s), saved %s/%s; want 200 and gear-photos/x-t5", rec.Code, rec.Body, data.folder, data.id)
	}
	g := data.entry.(Gear)
	if g.ID != "x-t5" || g.Name != "Fujifilm X-T5" || g.Description != "My main camera" || g.Crop.Fill != "white" {
		t.Errorf("saved %+v, want the path's ID and the name and description trimmed", g)
	}
}

func TestSaveRefusesAClash(t *testing.T) {
	data := &fakeData{saved: []json.RawMessage{
		json.RawMessage(`{"id":"xt5","kind":"camera","name":"fujifilm x-t5","image":"","description":"a"}`),
		json.RawMessage(`{"id":"x-t5","kind":"camera","name":"Fujifilm X-T5","image":"","description":"its own file"}`),
	}}
	rec := send(t, data, nil, http.MethodPut, "/gear-photos/x-t5", `{"kind":"camera","name":"Fujifilm X-T5","description":"b"}`)
	if rec.Code != http.StatusConflict || data.entry != nil || !strings.Contains(rec.Body.String(), "xt5") {
		t.Errorf("status %d (%s), saved %v; want 409 naming xt5 and nothing saved", rec.Code, rec.Body, data.entry)
	}
	// A lens may share a camera's name, and a file never clashes with itself.
	data.saved = data.saved[1:]
	if rec := send(t, data, nil, http.MethodPut, "/gear-photos/x-t5", `{"kind":"camera","name":"Fujifilm X-T5","description":"b"}`); rec.Code != http.StatusOK {
		t.Errorf("saving over its own file: status %d (%s), want 200", rec.Code, rec.Body)
	}
}

func TestSaveRefusesABadFile(t *testing.T) {
	whole := &plugin.Crop{Width: 1, Height: 1}
	tests := map[string]Gear{
		"bad ID":         {ID: "A A", Kind: camera, Name: "A", Description: "a"},
		"no kind":        {ID: "a", Name: "A", Description: "a"},
		"no name":        {ID: "a", Kind: lens, Description: "a"},
		"nothing":        {ID: "a", Kind: lens, Name: "A"},
		"not a link":     {ID: "a", Kind: lens, Name: "A", Image: "cdn/a.webp"},
		"original alone": {ID: "a", Kind: lens, Name: "A", Description: "a", Original: "https://cdn.example/a.png"},
		"odd fill":       {ID: "a", Kind: lens, Name: "A", Description: "a", Original: "https://cdn.example/a.png", Crop: &plugin.Crop{Width: 1, Height: 1, Fill: "plaid"}},
		"long text":      {ID: "a", Kind: lens, Name: "A", Description: strings.Repeat("a", maxDescription+1)},
	}
	for name, g := range tests {
		if _, problem := valid(g); problem == "" || !strings.HasSuffix(problem, ".") {
			t.Errorf("%s: valid() problem = %q, want a sentence saying what's wrong", name, problem)
		}
	}
	if _, problem := valid(Gear{ID: "a", Kind: lens, Name: "A", Image: "https://cdn.example/a.webp", Original: "https://cdn.example/a.png", Crop: whole}); problem != "" {
		t.Errorf("a cropped picture: valid() problem = %q, want none", problem)
	}
}

func TestDelete(t *testing.T) {
	data := &fakeData{}
	if rec := send(t, data, nil, http.MethodDelete, "/gear-photos/x-t5", ""); rec.Code != http.StatusOK || !data.deleted || data.id != "x-t5" {
		t.Errorf("DELETE: status %d, deleted %v %s; want 200 and x-t5", rec.Code, data.deleted, data.id)
	}
	data = &fakeData{}
	if rec := send(t, data, nil, http.MethodDelete, "/gear-photos/Not%20An%20ID", ""); rec.Code != http.StatusBadRequest || data.deleted {
		t.Errorf("DELETE with a bad ID: status %d, deleted %v; want 400 and nothing removed", rec.Code, data.deleted)
	}
}

func TestUploadAndCrop(t *testing.T) {
	pictures := &fakePictures{}
	rec := send(t, nil, pictures, http.MethodPost, "/gear-photos/image", "")
	if rec.Code != http.StatusOK || pictures.folder != "gear-photos" || !strings.Contains(rec.Body.String(), `"width":4`) {
		t.Errorf("POST /image: status %d (%s), folder %q; want the original in gear-photos", rec.Code, rec.Body, pictures.folder)
	}
	rec = send(t, nil, pictures, http.MethodPost, "/gear-photos/crop", `{"original":"https://cdn.example/gear/originals/a.png","crop":{"x":0,"y":0,"width":1,"height":1}}`)
	if rec.Code != http.StatusOK || pictures.original != "https://cdn.example/gear/originals/a.png" || pictures.size != cropSize {
		t.Errorf("POST /crop: status %d (%s), cropped %q at %+v; want the original at 267 × 200", rec.Code, rec.Body, pictures.original, pictures.size)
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
