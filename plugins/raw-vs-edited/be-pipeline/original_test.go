package rawvsedited

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin/plugintest"
)

// send sends body to method path on the plugin's routes with data, answering its recorder.
func send(t *testing.T, data plugin.Data, method, path, body string) *httptest.ResponseRecorder {
	t.Helper()
	return plugintest.Send(t, ID, (&server{data: data}).addRoutes, method, path, body)
}

// onePhoto is the photo files with only photo 12.
func onePhoto() []json.RawMessage {
	return []json.RawMessage{json.RawMessage(`{"id": 12, "file": "a.jpg"}`)}
}

const original = `{"file": "DSCF4800.jpg", "width": 6240, "height": 4160,
	"images": {"full": "https://cdn/x-original.jpg", "key": "photos/x-original.jpg", "small": "https://cdn/x-original-small.webp"},
	"showOnPortfolio": true, "crop": {"x": 1, "y": 2, "width": 3, "height": 4}}`

func TestSave(t *testing.T) {
	data := &plugintest.Data{PhotoFiles: onePhoto()}
	rec := send(t, data, http.MethodPut, "/raw-vs-edited/12", original)
	if rec.Code != http.StatusOK || data.Folder != "raw-vs-edited" || data.ID != "12" {
		t.Fatalf("status %d (%s), saved %s/%s; want 200 and raw-vs-edited/12", rec.Code, rec.Body, data.Folder, data.ID)
	}
	o, _ := data.Entry.(Original)
	if o.ID != 12 || o.key() != "photos/x-original.jpg" || !o.ShowOnPortfolio || string(o.Crop) == "" {
		t.Errorf("saved %+v, want the original with ID 12, its key, shown and cropped", o)
	}
}

func TestSaveRefusesABadOriginal(t *testing.T) {
	cases := map[string]struct {
		path, body string
		status     int
	}{
		"not an ID":     {"/raw-vs-edited/x", original, http.StatusBadRequest},
		"no key":        {"/raw-vs-edited/12", `{"width": 1, "height": 1, "images": {}}`, http.StatusBadRequest},
		"no size":       {"/raw-vs-edited/12", `{"width": null, "height": 1, "images": {"key": "k"}}`, http.StatusBadRequest},
		"unknown field": {"/raw-vs-edited/12", `{"width": 1, "height": 1, "images": {"key": "k"}, "x": 1}`, http.StatusBadRequest},
		"no photo":      {"/raw-vs-edited/13", original, http.StatusNotFound},
	}
	for name, c := range cases {
		data := &plugintest.Data{PhotoFiles: onePhoto()}
		if rec := send(t, data, http.MethodPut, c.path, c.body); rec.Code != c.status || data.Entry != nil {
			t.Errorf("%s: status %d (%s), saved %v; want %d and nothing saved", name, rec.Code, rec.Body, data.Entry, c.status)
		}
	}
}

func TestDelete(t *testing.T) {
	data := &plugintest.Data{}
	rec := send(t, data, http.MethodDelete, "/raw-vs-edited/12", "")
	if rec.Code != http.StatusOK || !data.Deleted || data.Folder != "raw-vs-edited" || data.ID != "12" {
		t.Errorf("status %d (%s), deleted %v %s/%s; want raw-vs-edited/12 deleted", rec.Code, rec.Body, data.Deleted, data.Folder, data.ID)
	}
}

func TestDeletingThePhotoRemovesItsOriginal(t *testing.T) {
	own := json.RawMessage(`{"id": 12, "width": 1, "height": 1, "images": {"key": "photos/x-original.jpg"}}`)
	photo := plugin.DeletedPhoto{File: "data/photos/a.json", ID: 12}
	if cleaned, changed := withoutPhoto(own, photo); cleaned != nil || !changed {
		t.Errorf("withoutPhoto(own) = %v, %v; want nil, true", cleaned, changed)
	}
	if key := originalImage(own, photo); key != "photos/x-original.jpg" {
		t.Errorf("originalImage(own) = %q, want its key", key)
	}
	other := plugin.DeletedPhoto{File: "data/photos/b.json", ID: 13}
	if _, changed := withoutPhoto(own, other); changed || originalImage(own, other) != "" {
		t.Errorf("another photo's delete changed or named photo 12's original")
	}
}

func TestKindIsInTheScriptsList(t *testing.T) {
	b, err := os.ReadFile("../../../scripts/data-kinds.json")
	if err != nil {
		t.Fatal(err)
	}
	var kinds []struct{ Folder, All, Plugin string }
	if err := json.Unmarshal(b, &kinds); err != nil {
		t.Fatal(err)
	}
	for _, k := range kinds {
		if k.Folder == Kind.Folder && k.All == Kind.AllFile && k.Plugin == ID {
			return
		}
	}
	t.Errorf("scripts/data-kinds.json has no %s / %s for plugin %s", Kind.Folder, Kind.AllFile, ID)
}
