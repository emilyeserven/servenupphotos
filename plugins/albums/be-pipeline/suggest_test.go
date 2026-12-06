package albums

import (
	"encoding/json"
	"net/http"
	"slices"
	"strings"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin/plugintest"
)

// dir is where the test photos' files are.
const dir = "data/photos/"

// newServer is a server whose album files are Japan and Kyoto (inside
// Japan) and whose photo files are photos, by name. The genre Street takes
// its name, as do the albums.
func newServer(photos map[string]string) (*server, *plugintest.PhotoGroups) {
	data := &plugintest.Data{
		Files: []json.RawMessage{
			json.RawMessage(`{"id":"japan","name":"Japan","description":"","parent":null}`),
			json.RawMessage(`{"id":"kyoto","name":"Kyoto","description":"","parent":"japan"}`),
		},
		Taken: map[string]string{
			"street": "a genre has that name",
			"japan":  "an album has that name",
			"kyoto":  "an album has that name",
		},
	}
	groups := &plugintest.PhotoGroups{Photos: plugintest.Scan(dir, photos)}
	return &server{data: data, groups: groups}, groups
}

func TestPickAsksForPhotosWithoutAnAlbum(t *testing.T) {
	s, groups := newServer(nil)
	groups.Picked = plugin.Pick{Branch: "photo-data", PhotoFiles: 5, Without: 4, Photos: []plugin.PickedPhoto{{Name: "a"}}}
	add := func(r *plugin.Router) { addRoutes(r, plugin.Services{Data: s.data, PhotoGroups: s.groups}) }
	rec := plugintest.Send(t, ID, add, http.MethodPost, "/albums/suggestions/pick", `{"skip":["data/photos/z.json"],"count":3}`)
	var got Pick
	if err := json.Unmarshal(rec.Body.Bytes(), &got); err != nil || rec.Code != http.StatusOK {
		t.Fatalf("pick answered %d %s: %v", rec.Code, rec.Body, err)
	}
	if got.WithoutAlbum != 4 || got.PhotoFiles != 5 || len(got.Photos) != 1 {
		t.Errorf("pick = %+v, want 4 without an album of 5 photo files and 1 photo", got)
	}
	if groups.PickFolder != "albums" || groups.PickOptions.Count != 3 || !slices.Equal(groups.PickOptions.Skip, []string{"data/photos/z.json"}) {
		t.Errorf("picked from %q with %+v, want the albums, 3 photos and z skipped", groups.PickFolder, groups.PickOptions)
	}

	groups.Picked = plugin.Pick{}
	if rec := plugintest.Send(t, ID, add, http.MethodPost, "/albums/suggestions/pick", `{}`); rec.Code != http.StatusNotFound {
		t.Errorf("pick with nothing left = %d, want 404", rec.Code)
	}
}

func TestApplyHandsTheSaveToTheHost(t *testing.T) {
	albums := &plugintest.Albums{}
	add := func(r *plugin.Router) { addRoutes(r, plugin.Services{Albums: albums}) }
	body := `{"newAlbums":[{"id":"osaka","name":"Osaka","description":"","parent":"japan","hidden":true}],"photos":[{"path":"data/photos/a.json","albums":["osaka"]}]}`
	rec := plugintest.Send(t, ID, add, http.MethodPost, "/albums/suggestions", body)
	if rec.Code != http.StatusOK || albums.Added == nil {
		t.Fatalf("save answered %d %s, want 200 and the save handed on", rec.Code, rec.Body)
	}
	want := plugin.NewAlbum{ID: "osaka", Name: "Osaka", Parent: "japan", Hidden: true}
	if got := albums.Added; len(got.NewAlbums) != 1 || got.NewAlbums[0] != want || len(got.Photos) != 1 || got.Photos[0].Path != "data/photos/a.json" {
		t.Errorf("saved %+v, want the new album osaka and a.json in it", got)
	}
}

const answerText = "```json\n" + `{
  "albums": [
    {"album": "Kyoto", "photos": ["a", "zzz"]},
    {"album": "Osaka at Night", "description": "Neon and food stalls", "parent": "Japan", "photos": ["b"]},
    {"album": "kyoto", "photos": ["b"]},
    {"album": "Street", "photos": ["a"]},
    {"album": "Nowhere", "parent": "Atlantis", "photos": []}
  ]
}` + "\n```"

func TestPreview(t *testing.T) {
	s, _ := newServer(map[string]string{"a": `{"albums":[]}`, "b": `{"albums":[]}`})
	a, b := dir+"a.json", dir+"b.json"
	got, err := s.preview(t.Context(), []string{a, b}, answerText)
	if err != nil {
		t.Fatalf("preview() error = %v", err)
	}
	if len(got.Albums) != 4 {
		t.Fatalf("Albums = %+v, want kyoto (merged), osaka-at-night, Street and nowhere", got.Albums)
	}
	kyoto, osaka, street, nowhere := got.Albums[0], got.Albums[1], got.Albums[2], got.Albums[3]
	if kyoto.ID != "kyoto" || kyoto.New || !slices.Equal(kyoto.Photos, []string{a, b}) {
		t.Errorf("kyoto = %+v, want the existing album with a and b", kyoto)
	}
	if osaka.ID != "osaka-at-night" || !osaka.New || osaka.Name != "Osaka at Night" || osaka.Parent != "japan" || osaka.Description != "Neon and food stalls" {
		t.Errorf("osaka = %+v, want a new album inside japan", osaka)
	}
	if street.Reason == "" || !strings.Contains(street.Reason, "genre") {
		t.Errorf("street = %+v, want left out as a genre's name", street)
	}
	if nowhere.Parent != "" || !nowhere.New {
		t.Errorf("nowhere = %+v, want a new album with no parent", nowhere)
	}
	if !slices.Equal(got.Unknown, []string{"zzz"}) {
		t.Errorf("Unknown = %v, want zzz", got.Unknown)
	}

	for _, bad := range []string{"no json", `{"albums": []}`} {
		if _, err := s.preview(t.Context(), []string{a}, bad); err == nil {
			t.Errorf("preview(%q) error = nil", bad)
		}
	}
}

func TestPreviewOutsideThePick(t *testing.T) {
	s, _ := newServer(map[string]string{"a": `{}`, "b": `{}`})
	got, err := s.preview(t.Context(), []string{dir + "a.json"}, `{"albums":[{"album":"Kyoto Nights","photos":["a","b","zzz"]}]}`)
	if err != nil {
		t.Fatalf("preview() error = %v", err)
	}
	if len(got.Albums) != 1 || !slices.Equal(got.Albums[0].Photos, []string{dir + "a.json", dir + "b.json"}) {
		t.Errorf("Albums = %+v, want a and b in Kyoto Nights", got.Albums)
	}
	if !slices.Equal(got.Unknown, []string{"zzz"}) || len(got.Others) != 1 {
		t.Errorf("Unknown = %v, Others = %+v, want zzz unknown and b found", got.Unknown, got.Others)
	}
}
