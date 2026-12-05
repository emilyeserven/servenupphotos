package relatedphotos

import (
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"slices"
	"strings"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin/plugintest"
)

// photoFile is a photo file with an image, these tags and this city, taken on day.
func photoFile(id int, tags, city, day string) json.RawMessage {
	return json.RawMessage(fmt.Sprintf(`{"id": %d, "file": "x.jpg", "width": 4, "height": 3, "images": {"small": "https://cdn/x.webp"}, `+
		`"tags": %s, "city": %q, "createDate": "%s 10:00:00"}`, id, tags, city, day))
}

// fourPhotos are photos 1 and 2, which share two tags and a city; 3, which shares one tag and
// was taken closer to 2 than to 1; and 4, which shares nothing.
func fourPhotos() []json.RawMessage {
	return []json.RawMessage{
		photoFile(1, `["canal", "boats"]`, "Amsterdam", "2016:12:16"),
		photoFile(2, `["canal", "boats"]`, "Amsterdam", "2017:01:02"),
		photoFile(3, `["canal"]`, "Utrecht", "2018:05:05"),
		photoFile(4, `["forest"]`, "", "2019:07:07"),
	}
}

// send sends body to method path on a router with data, answering its recorder.
func send(t *testing.T, data plugin.Data, method, path, body string) *httptest.ResponseRecorder {
	t.Helper()
	mux := http.NewServeMux()
	(&server{data: data}).addRoutes(plugin.NewRouter(mux, ID, func() bool { return true }))
	rec := httptest.NewRecorder()
	mux.ServeHTTP(rec, httptest.NewRequestWithContext(t.Context(), method, path, strings.NewReader(body)))
	return rec
}

func TestFind(t *testing.T) {
	data := &plugintest.Data{PhotoFiles: fourPhotos()}
	rec := send(t, data, http.MethodPost, "/related-photos/find", "")
	if rec.Code != http.StatusOK || data.Folder != "related-photos" {
		t.Fatalf("status %d (%s), saved in %q; want 200 and related-photos", rec.Code, rec.Body, data.Folder)
	}
	if !strings.Contains(rec.Body.String(), `"photoFiles":4`) {
		t.Errorf("answer %s, want photoFiles 4", rec.Body)
	}
	// Photo 4 has no related photos and no file yet, so it gets none.
	want := map[string][]int{"1": {2, 3}, "2": {1, 3}, "3": {2, 1}}
	if len(data.Saved) != len(want) {
		t.Errorf("saved %v, want files for 1, 2 and 3", data.Saved)
	}
	for id, ids := range want {
		r, _ := data.Saved[id].(Related)
		if !slices.Equal(r.Similar, ids) || r.Picked == nil || r.Notes == nil {
			t.Errorf("%s = %+v, want similar %v and empty picks", id, r, ids)
		}
	}
}

func TestFindKeepsPicksAndSkipsUpToDateFiles(t *testing.T) {
	data := &plugintest.Data{PhotoFiles: fourPhotos(), Files: []json.RawMessage{
		json.RawMessage(`{"id": 1, "picked": [4], "notes": {"4": "Forest"}, "similar": []}`),
		json.RawMessage(`{"id": 2, "picked": [], "notes": {}, "similar": [1, 3]}`),
	}}
	if rec := send(t, data, http.MethodPost, "/related-photos/find", ""); rec.Code != http.StatusOK {
		t.Fatalf("status %d (%s), want 200", rec.Code, rec.Body)
	}
	if _, ok := data.Saved["2"]; ok {
		t.Errorf("saved 2 again, want it left as it was")
	}
	one, _ := data.Saved["1"].(Related)
	if !slices.Equal(one.Picked, []int{4}) || one.Notes["4"] != "Forest" || !slices.Equal(one.Similar, []int{2, 3}) {
		t.Errorf("1 = %+v, want its pick and note kept and similar [2 3]", one)
	}
}

func TestFindWhenUpToDate(t *testing.T) {
	data := &plugintest.Data{PhotoFiles: fourPhotos(), Files: []json.RawMessage{
		json.RawMessage(`{"id": 1, "similar": [2, 3]}`),
		json.RawMessage(`{"id": 2, "similar": [1, 3]}`),
		json.RawMessage(`{"id": 3, "similar": [2, 1]}`),
	}}
	rec := send(t, data, http.MethodPost, "/related-photos/find", "")
	if rec.Code != http.StatusConflict || !strings.Contains(rec.Body.String(), "already up to date") {
		t.Errorf("status %d (%s), want 409 already up to date", rec.Code, rec.Body)
	}
}

func TestSavePicks(t *testing.T) {
	data := &plugintest.Data{PhotoFiles: fourPhotos(), Files: []json.RawMessage{
		json.RawMessage(`{"id": 1, "picked": [], "notes": {}, "similar": [2, 3]}`),
	}}
	rec := send(t, data, http.MethodPut, "/related-photos/1", `{"ids": [4, 3], "notes": {"4": "  Same canal at night ", "3": " ", "2": "Not picked"}}`)
	if rec.Code != http.StatusOK || data.ID != "1" {
		t.Fatalf("status %d (%s), saved %q; want 200 and 1", rec.Code, rec.Body, data.ID)
	}
	saved, _ := json.Marshal(data.Entry)
	want := `{"id":1,"picked":[4,3],"notes":{"4":"Same canal at night"},"similar":[2,3]}`
	if string(saved) != want {
		t.Errorf("saved %s, want %s", saved, want)
	}
}

func TestSavePicksForAPhotoWithoutAFile(t *testing.T) {
	data := &plugintest.Data{PhotoFiles: fourPhotos()}
	if rec := send(t, data, http.MethodPut, "/related-photos/4", `{"ids": [1]}`); rec.Code != http.StatusOK {
		t.Fatalf("status %d (%s), want 200", rec.Code, rec.Body)
	}
	saved, _ := json.Marshal(data.Entry)
	if want := `{"id":4,"picked":[1],"notes":{},"similar":[]}`; string(saved) != want {
		t.Errorf("saved %s, want %s", saved, want)
	}
}

func TestSavePicksRefuses(t *testing.T) {
	tests := []struct {
		name, path, body, want string
	}{
		{"not a photo", "/related-photos/99", `{"ids": [2]}`, "no photo with the ID 99"},
		{"not an ID", "/related-photos/x", `{"ids": [2]}`, "whole numbers"},
		{"itself", "/related-photos/1", `{"ids": [1]}`, "like itself"},
		{"twice", "/related-photos/1", `{"ids": [2, 2]}`, "more than once"},
		{"unknown ID", "/related-photos/1", `{"ids": [99]}`, "no photo with the ID 99"},
		{"long note", "/related-photos/1", `{"ids": [2], "notes": {"2": "` + strings.Repeat("a", 281) + `"}}`, "longer than 280"},
		{"too many", "/related-photos/1", `{"ids": [2, 3, 4, 5, 6, 7, 8]}`, "up to 6 photos"},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			data := &plugintest.Data{PhotoFiles: fourPhotos()}
			rec := send(t, data, http.MethodPut, tt.path, tt.body)
			if rec.Code != http.StatusBadRequest || !strings.Contains(rec.Body.String(), tt.want) {
				t.Errorf("status %d (%s), want 400 containing %q", rec.Code, rec.Body, tt.want)
			}
			if data.Entry != nil {
				t.Errorf("saved %v, want nothing", data.Entry)
			}
		})
	}
}

func TestSavePicksAlreadySaved(t *testing.T) {
	data := &plugintest.Data{PhotoFiles: fourPhotos(), Files: []json.RawMessage{
		json.RawMessage(`{"id": 1, "picked": [2], "notes": {}, "similar": []}`),
	}}
	rec := send(t, data, http.MethodPut, "/related-photos/1", `{"ids": [2]}`)
	if rec.Code != http.StatusConflict || !strings.Contains(rec.Body.String(), "already saved") {
		t.Errorf("status %d (%s), want 409 already saved", rec.Code, rec.Body)
	}
}

func TestWithoutPhoto(t *testing.T) {
	entry := json.RawMessage(`{"id": 1, "picked": [4, 3], "notes": {"4": "Forest"}, "similar": [2, 4]}`)
	cleaned, changed := withoutPhoto(entry, plugin.DeletedPhoto{ID: 4})
	got, _ := json.Marshal(cleaned)
	if want := `{"id":1,"picked":[3],"notes":{},"similar":[2]}`; !changed || string(got) != want {
		t.Errorf("withoutPhoto() = %s, %v; want %s, true", got, changed, want)
	}
	if _, changed := withoutPhoto(entry, plugin.DeletedPhoto{ID: 9}); changed {
		t.Errorf("withoutPhoto() of a photo it doesn't name changed it")
	}
	own, changed := withoutPhoto(entry, plugin.DeletedPhoto{ID: 1})
	got, _ = json.Marshal(own)
	if want := `{"id":1,"picked":[],"notes":{},"similar":[]}`; !changed || string(got) != want {
		t.Errorf("withoutPhoto() of the file's own photo = %s, %v; want %s, true", got, changed, want)
	}
}

// TestKindIsInTheScriptsList checks that scripts/data-kinds.json lists the kind with this
// plugin's ID, so the "Combine photo data" workflow and `pnpm photos:local` combine it.
func TestKindIsInTheScriptsList(t *testing.T) {
	raw, err := os.ReadFile("../../../scripts/data-kinds.json")
	if err != nil {
		t.Fatal(err)
	}
	var kinds []struct{ Folder, All, Plugin string }
	if err := json.Unmarshal(raw, &kinds); err != nil {
		t.Fatal(err)
	}
	if !slices.Contains(kinds, struct{ Folder, All, Plugin string }{Kind.Folder, Kind.AllFile, ID}) {
		t.Errorf("scripts/data-kinds.json doesn't list %s/%s for %s", Kind.Folder, Kind.AllFile, ID)
	}
}
