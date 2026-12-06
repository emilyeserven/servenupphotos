package genres

import (
	"encoding/json"
	"slices"
	"strings"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin/plugintest"
)

// dir is where the test photos' files are.
const dir = "data/photos/"

// testGenres is the genres Architecture, Traditional architecture (under
// it) and Street.
var testGenres = []string{
	`{"id":"architecture","name":"Architecture","description":"","photos":[]}`,
	`{"id":"traditional-architecture","name":"Traditional architecture","description":"","parent":"architecture","photos":[]}`,
	`{"id":"street","name":"Street","description":"","photos":[2]}`,
}

// newServer is a server whose genre files are testGenres and whose photo
// files are photos, by name, each JSON as the pages get it (with its
// "genres"). The tag temple takes its name, as do the genres.
func newServer(photos map[string]string) (*server, *plugintest.Data, *plugintest.PhotoGroups) {
	data := &plugintest.Data{Taken: map[string]string{"temple": "a tag has that name"}}
	for _, raw := range testGenres {
		var g struct{ ID, Name string }
		_ = json.Unmarshal([]byte(raw), &g)
		data.Files = append(data.Files, json.RawMessage(raw))
		data.Taken[g.ID], data.Taken[strings.ToLower(g.Name)] = "a genre has that name", "a genre has that name"
	}
	groups := &plugintest.PhotoGroups{
		Photos: plugintest.Scan(dir, photos),
		Saved:  plugin.GroupsSaved{Saved: plugin.Saved{Changes: []plugin.Change{{Path: "x"}}}, Files: 2, Photos: 2},
	}
	return &server{data: data, groups: groups}, data, groups
}

// names is the names of photos.
func names(photos []plugin.PickedPhoto) []string {
	var out []string
	for _, p := range photos {
		out = append(out, p.Name)
	}
	return out
}

func TestPick(t *testing.T) {
	s, _, _ := newServer(map[string]string{
		"c": `{"id":3,"genres":[]}`, "a": `{"id":1,"genres":[]}`, "b": `{"id":2,"genres":["street"]}`,
		"d": `{"id":4,"genres":["traditional-architecture"]}`, "f": `{"file":`,
	})
	got, err := s.pick(t.Context(), PickOptions{})
	if err != nil {
		t.Fatalf("pick() error = %v", err)
	}
	// b and d have genres and f can't be read; the rest go by file name.
	if !slices.Equal(names(got.Photos), []string{"a", "c"}) || got.WithoutGenres != 2 || got.PhotoFiles != 5 {
		t.Errorf("pick() = %+v, want a and c, 2 without genres of 5", got)
	}
	if got, err := s.pick(t.Context(), PickOptions{Skip: []string{dir + "a.json"}, Count: 1}); err != nil || !slices.Equal(names(got.Photos), []string{"c"}) {
		t.Errorf("pick(skip a, count 1) = %v, %v; want c", names(got.Photos), err)
	}
	if got, err := s.pick(t.Context(), PickOptions{Reassign: true, Genre: "architecture"}); err != nil || !slices.Equal(names(got.Photos), []string{"d"}) || got.Matching != 1 {
		t.Errorf("pick(reassign architecture) = %+v, %v; want d, from its subgenre", got, err)
	}
	if _, err := s.pick(t.Context(), PickOptions{Reassign: true, Genre: "nope"}); err == nil {
		t.Error("pick(not a genre) error = nil")
	}
	if _, err := s.pick(t.Context(), PickOptions{Skip: []string{dir + "a.json", dir + "c.json"}}); err == nil || !strings.Contains(err.Error(), "no more photos") {
		t.Errorf("pick(skip all) error = %v, want no more photos", err)
	}
}

const testAnswer = "```json\n" + `{
  "photos": [
    {"photo": "a", "genres": ["Street", "Night", "temple"]},
    {"photo": "b", "genres": ["street", "night photography", "Night"]},
    {"photo": "c", "genres": ["Kyoto machiya"]},
    {"photo": "zzz", "genres": ["Street"]}
  ],
  "newGenres": [
    {"genre": "Night", "description": "Photos taken after dark."},
    {"genre": "Kyoto machiya", "parent": "Traditional architecture"}
  ]
}` + "\n```"

func TestPreview(t *testing.T) {
	s, _, _ := newServer(map[string]string{"a": `{"id":1,"genres":[]}`, "b": `{"id":2,"genres":["street"]}`, "c": `{"id":3,"genres":[]}`})
	got, err := s.preview(t.Context(), []string{dir + "a.json", dir + "b.json"}, testAnswer, false)
	if err != nil {
		t.Fatalf("preview() error = %v", err)
	}
	a, b := got.Photos[0], got.Photos[1]
	if !slices.Equal(a.Add, []string{"street", "night"}) || len(a.Skipped) != 1 || !strings.Contains(a.Skipped[0].Reason, "a tag has that name") {
		t.Errorf("a = %+v, want street and night, temple left out as a tag", a)
	}
	if !slices.Equal(b.Add, []string{"night-photography", "night"}) || !slices.Equal(b.Already, []string{"street"}) {
		t.Errorf("b = %+v, want night-photography and night added, street already there", b)
	}
	want := []GenreNew{
		{ID: "night", Name: "Night", Description: "Photos taken after dark."},
		{ID: "night-photography", Name: "night photography"},
		{ID: "kyoto-machiya", Name: "Kyoto machiya", Parent: "traditional-architecture"},
	}
	if !slices.Equal(got.NewGenres, want) {
		t.Errorf("NewGenres = %+v, want %+v", got.NewGenres, want)
	}
	if !slices.Equal(got.Unknown, []string{"zzz"}) || !slices.Equal(names(got.Others), []string{"c"}) {
		t.Errorf("Unknown = %v and Others = %v, want zzz and c", got.Unknown, names(got.Others))
	}
	if got, _ := s.preview(t.Context(), []string{dir + "b.json"}, testAnswer, true); !slices.Equal(got.Photos[0].Add, []string{"street", "night-photography", "night"}) {
		t.Errorf("preview(reassign) b = %+v, want every genre in Add", got.Photos[0])
	}
	if _, err := s.preview(t.Context(), []string{dir + "a.json"}, `{"photos": []}`, false); err == nil {
		t.Error("preview(no photos) error = nil")
	}
}

func TestApply(t *testing.T) {
	s, _, groups := newServer(map[string]string{"a": `{"id":1}`, "b": `{"id":2}`})
	got, err := s.apply(t.Context(), Suggestions{
		NewGenres: []NewGenre{
			{ID: "kyoto-machiya", Name: "Kyoto machiya", Parent: "night"},
			{ID: "night", Name: "Night", Description: "Photos taken after dark."},
		},
		Photos: []SuggestedPhoto{{Path: dir + "a.json", Genres: []string{"night"}}, {Path: dir + "b.json", Genres: []string{"street", "kyoto-machiya"}}},
	})
	if err != nil || got.NewGenres != 2 || got.Photos != 2 {
		t.Fatalf("apply() = %+v, %v; want 2 new genres and 2 photos", got, err)
	}
	save := groups.Saves[0]
	night, _ := json.Marshal(save.New["night"])
	machiya, _ := json.Marshal(save.New["kyoto-machiya"])
	if save.Folder != "genres" || string(night) != `{"id":"night","name":"Night","description":"Photos taken after dark."}` || !strings.Contains(string(machiya), `"parent":"night"`) {
		t.Errorf("saved %+v, %s and %s; want night, and Kyoto machiya under it", save, night, machiya)
	}
	if len(save.Members) != 2 || save.Members[1].Replace || !slices.Equal(save.Members[1].IDs, []string{"street", "kyoto-machiya"}) {
		t.Errorf("Members = %+v, want b added to street and kyoto-machiya", save.Members)
	}

	for name, sg := range map[string]Suggestions{
		"no photos":        {},
		"reassign to none": {Reassign: true, Photos: []SuggestedPhoto{{Path: dir + "a.json"}}},
		"taken name":       {NewGenres: []NewGenre{{ID: "temple", Name: "Temple"}}, Photos: []SuggestedPhoto{{Path: dir + "a.json", Genres: []string{"temple"}}}},
		"missing parent":   {NewGenres: []NewGenre{{ID: "dusk", Name: "Dusk", Parent: "nope"}}, Photos: []SuggestedPhoto{{Path: dir + "a.json", Genres: []string{"dusk"}}}},
	} {
		if _, err := s.apply(t.Context(), sg); err == nil {
			t.Errorf("apply(%s) error = nil", name)
		}
	}
	groups.Saved = plugin.GroupsSaved{}
	if _, err := s.apply(t.Context(), Suggestions{Photos: []SuggestedPhoto{{Path: dir + "a.json", Genres: []string{"street"}}}}); err == nil {
		t.Error("apply(nothing changes) error = nil")
	}
}
