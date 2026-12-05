package instagram

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin/plugintest"
)

func send(t *testing.T, data *plugintest.Data, method, path, body string) *httptest.ResponseRecorder {
	t.Helper()
	return plugintest.Send(t, ID, (&server{data: data}).addRoutes, method, path, body)
}

func TestSavePhotos(t *testing.T) {
	data := &plugintest.Data{}
	body := `{"photos": [
		{"id": 1, "day": "2026-11-10", "gridAnchor": true, "gridGroupName": "  Autumn  "},
		{"id": 2, "day": null, "gridAnchor": false, "gridGroupName": " "}
	]}`
	if rec := send(t, data, http.MethodPut, "/instagram/photos", body); rec.Code != http.StatusOK {
		t.Fatalf("PUT /instagram/photos = %d %s, want 200", rec.Code, rec.Body)
	}
	if data.Folder != "instagram" {
		t.Errorf("saved in %q, want instagram", data.Folder)
	}
	first, ok := data.Saved["1"].(Photo)
	if !ok || *first.Day != "2026-11-10" || !first.GridAnchor || *first.GridGroupName != "Autumn" {
		t.Errorf("photo 1 = %+v, want its day, anchor and trimmed name", data.Saved["1"])
	}
	// A photo with nothing left to say is removed.
	if second, ok := data.Saved["2"]; !ok || second != nil {
		t.Errorf("photo 2 = %+v, want nil to remove its file", second)
	}
}

func TestSavePhotosRefuses(t *testing.T) {
	for name, body := range map[string]string{
		"none":      `{"photos": []}`,
		"no id":     `{"photos": [{"id": 0}]}`,
		"bad day":   `{"photos": [{"id": 1, "day": "10 November"}]}`,
		"twice":     `{"photos": [{"id": 1}, {"id": 1}]}`,
		"long name": `{"photos": [{"id": 1, "gridGroupName": "` + string(make([]byte, 201)) + `"}]}`,
	} {
		t.Run(name, func(t *testing.T) {
			if rec := send(t, &plugintest.Data{}, http.MethodPut, "/instagram/photos", body); rec.Code != http.StatusBadRequest {
				t.Errorf("PUT = %d %s, want 400", rec.Code, rec.Body)
			}
		})
	}
}

func TestNotStoredPost(t *testing.T) {
	data := &plugintest.Data{}
	if rec := send(t, data, http.MethodPut, "/instagram/not-stored/2026-11-10", `{"note": " Reel "}`); rec.Code != http.StatusOK {
		t.Fatalf("PUT = %d %s, want 200", rec.Code, rec.Body)
	}
	want := NotStoredPost{ID: "2026-11-10", Day: "2026-11-10", Note: "Reel"}
	if data.Folder != "instagram-notstored" || data.Entry != want {
		t.Errorf("saved %q %+v, want %+v in instagram-notstored", data.Folder, data.Entry, want)
	}
	if rec := send(t, data, http.MethodPut, "/instagram/not-stored/someday", `{}`); rec.Code != http.StatusBadRequest {
		t.Errorf("PUT of a path that isn't a day = %d, want 400", rec.Code)
	}
	if rec := send(t, data, http.MethodDelete, "/instagram/not-stored/2026-11-10", ""); rec.Code != http.StatusOK || !data.Deleted {
		t.Errorf("DELETE = %d, deleted %v; want it removed", rec.Code, data.Deleted)
	}
}

func TestWithoutPhotoRemovesItsOwnFile(t *testing.T) {
	file := json.RawMessage(`{"id": 7, "day": "2026-11-10", "gridAnchor": false, "gridGroupName": null}`)
	if cleaned, changed := withoutPhoto(file, plugin.DeletedPhoto{ID: 7}); !changed || cleaned != nil {
		t.Errorf("deleting photo 7 = %v, %v; want its file removed", cleaned, changed)
	}
	if _, changed := withoutPhoto(file, plugin.DeletedPhoto{ID: 8}); changed {
		t.Error("deleting photo 8 changed photo 7's file")
	}
}

func TestKindsAreInTheScriptsList(t *testing.T) {
	plugintest.CheckKindsListed(t, ID, Kind, NotStoredKind)
}
