package github

import (
	"cmp"
	"encoding/json"
	"slices"
	"strings"
	"testing"
)

// genreTreeRepo is bulkTagRepo's repository with Architecture, Temples under
// it, and Street as genres, and photos in it.
// genres gives each genre's photos by ID.
func genreTreeRepo(t *testing.T, photos map[string]string, genres map[string]string) *Client {
	t.Helper()
	f, c := newFakeGitHub(t)
	files := map[string]string{
		photosDir + "ALLPHOTOS.json":           "[]\n",
		dataRoot + "/genres/street.json":       `{"id":"street","name":"Street","description":"","photos":` + cmp.Or(genres["street"], "[]") + `}`,
		dataRoot + "/genres/architecture.json": `{"id":"architecture","name":"Architecture","description":"","photos":` + cmp.Or(genres["architecture"], "[]") + `}`,
		dataRoot + "/genres/temples.json":      `{"id":"temples","name":"Temples","description":"","parent":"architecture","photos":` + cmp.Or(genres["temples"], "[]") + `}`,
	}
	for name, content := range photos {
		files[photosDir+name] = content
	}
	f.openPull(prBranch, files)
	return c
}

func TestPickGenrePhotosToReassign(t *testing.T) {
	c := genreTreeRepo(t, map[string]string{
		"a.json": `{"id":1}`,
		"b.json": `{"id":2}`,
		"c.json": `{"id":3}`,
		"d.json": `{"id":4}`,
	}, map[string]string{"architecture": "[1]", "temples": "[2]", "street": "[2, 3]"})
	names := func(o GenrePickOptions) []string {
		got, err := c.PickGenrePhotos(t.Context(), baseURLSettings, o)
		if err != nil {
			t.Fatalf("PickGenrePhotos(%+v) error = %v", o, err)
		}
		var out []string
		for _, p := range got.Photos {
			out = append(out, p.Name)
		}
		return out
	}
	if got := names(GenrePickOptions{Reassign: true}); !slices.Equal(got, []string{"a", "b", "c"}) {
		t.Errorf("reassign any genre picked %v, want a, b and c", got)
	}
	// b is in Temples, under Architecture.
	if got := names(GenrePickOptions{Reassign: true, Genre: "architecture"}); !slices.Equal(got, []string{"a", "b"}) {
		t.Errorf("reassign architecture picked %v, want a and b", got)
	}
	if _, err := c.PickGenrePhotos(t.Context(), baseURLSettings, GenrePickOptions{Reassign: true, Genre: "macro"}); err == nil {
		t.Error("PickGenrePhotos(not a genre) error = nil, want one")
	}
}

func TestPreviewGenreReassignWithSubgenre(t *testing.T) {
	c := genreTreeRepo(t, map[string]string{"a.json": `{"id":1}`}, map[string]string{"architecture": "[1]", "street": "[1]"})
	answer := `{
  "photos": [{"photo": "a", "genres": ["Traditional architecture", "Street"]}],
  "newGenres": [{"genre": "Traditional architecture", "parent": "Architecture", "description": "Old buildings."}]
}`
	got, err := c.PreviewGenreSuggestions(t.Context(), baseURLSettings, []string{photosDir + "a.json"}, answer, true)
	if err != nil {
		t.Fatalf("PreviewGenreSuggestions() error = %v", err)
	}
	// Reassigning lists street too, though the photo has it, since the list replaces its genres.
	if a := got.Photos[0]; !slices.Equal(a.Add, []string{"traditional-architecture", "street"}) {
		t.Errorf("a = %+v, want traditional-architecture and street", a)
	}
	want := []GenreNew{{ID: "traditional-architecture", Name: "Traditional architecture", Description: "Old buildings.", Parent: "architecture"}}
	if !slices.Equal(got.NewGenres, want) {
		t.Errorf("NewGenres = %+v, want %+v", got.NewGenres, want)
	}
}

func TestApplyGenreReassign(t *testing.T) {
	c := genreTreeRepo(t, map[string]string{"a.json": `{"id":1}`}, map[string]string{"architecture": "[1]", "street": "[1]"})
	got, err := c.ApplyGenreSuggestions(t.Context(), baseURLSettings, GenreSuggestions{
		NewGenres: []NewGroup{{ID: "traditional-architecture", Name: "Traditional architecture", Parent: "architecture"}},
		Photos:    []GenrePhoto{{Path: photosDir + "a.json", Genres: []string{"traditional-architecture"}}},
		Reassign:  true,
	})
	if err != nil {
		t.Fatalf("ApplyGenreSuggestions() error = %v", err)
	}
	if got.NewGenres != 1 || got.Photos != 1 {
		t.Errorf("ApplyGenreSuggestions() = %+v, want 1 new genre and 1 photo", got)
	}
	genre, _ := stagedContent(t, c, dataRoot+"/genres/traditional-architecture.json")
	if !strings.Contains(genre.Content, `"parent": "architecture"`) || !strings.Contains(genre.Content, `"photos": [1]`) {
		t.Errorf("traditional-architecture.json = %s, want it under architecture with a in it", genre.Content)
	}
	// Reassigning takes a out of the genres it had.
	for _, id := range []string{"architecture", "street"} {
		was, _ := stagedContent(t, c, dataRoot+"/genres/"+id+".json")
		var g groupJSON
		if json.Unmarshal([]byte(was.Content), &g) != nil || len(g.Photos) != 0 {
			t.Errorf("%s.json = %s, want a taken out", id, was.Content)
		}
	}

	empty := GenreSuggestions{Photos: []GenrePhoto{{Path: photosDir + "a.json"}}, Reassign: true}
	if _, err := c.ApplyGenreSuggestions(t.Context(), baseURLSettings, empty); err == nil {
		t.Error("ApplyGenreSuggestions(reassign to no genres) error = nil, want one")
	}
}
