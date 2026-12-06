package github

import (
	"encoding/json"
	"slices"
	"strings"
	"testing"
)

const (
	streetFile = dataRoot + "/genres/street.json"
	nightFile  = dataRoot + "/genres/night.json"
)

// genrePhotos is the photo IDs the genre file at p lists as the next Commit
// will have it.
func genrePhotos(t *testing.T, c *Client, p string) []int {
	t.Helper()
	staged, ok := stagedContent(t, c, p)
	if !ok {
		t.Fatalf("%s isn't pending", p)
	}
	var g groupJSON
	if err := json.Unmarshal([]byte(staged.Content), &g); err != nil {
		t.Fatalf("%s = %s: %v", p, staged.Content, err)
	}
	return g.Photos
}

func TestUpdateSavesGenresInTheGenreFiles(t *testing.T) {
	const file = photosDir + "DSC0001.json"
	f, c := newFakeGitHub(t)
	f.openPull(prBranch, map[string]string{
		file:       "{\n  \"id\": 7,\n  \"file\": \"DSC0001.jpg\"\n}\n",
		streetFile: "{\n  \"id\": \"street\",\n  \"name\": \"Street\",\n  \"description\": \"\",\n  \"photos\": [3, 7]\n}\n",
		nightFile:  "{\n  \"id\": \"night\",\n  \"name\": \"Night\",\n  \"description\": \"\"\n}\n",
	})
	got, err := c.Update(t.Context(), pullGH, file, "", json.RawMessage(`{"id":7,"file":"DSC0001.jpg","genres":["night"]}`))
	if err != nil {
		t.Fatalf("Update() error = %v", err)
	}
	// The photo file itself is as it was, so only the genre files change.
	if strings.Contains(string(got.Data), "genres") || len(got.Changes) != 2 || !got.Changed {
		t.Errorf("Update() = %+v, want the genres left out of the photo and 2 genre files changed", got)
	}
	if _, ok := stagedContent(t, c, file); ok {
		t.Error("the photo file is pending, want it left as it was")
	}
	if photos := genrePhotos(t, c, streetFile); !slices.Equal(photos, []int{3}) {
		t.Errorf("street lists %v, want the photo taken out", photos)
	}
	if photos := genrePhotos(t, c, nightFile); !slices.Equal(photos, []int{7}) {
		t.Errorf("night lists %v, want the photo added", photos)
	}

	// Leaving genres out of the data leaves the photo's genres as they are.
	if _, err := c.Update(t.Context(), pullGH, file, "", json.RawMessage(`{"id":7,"file":"DSC0001.jpg","title":"Night"}`)); err != nil {
		t.Fatalf("Update() without genres error = %v", err)
	}
	if photos := genrePhotos(t, c, nightFile); !slices.Equal(photos, []int{7}) {
		t.Errorf("night lists %v after a save without genres, want the photo still in it", photos)
	}

	if _, err := c.Update(t.Context(), pullGH, file, "", json.RawMessage(`{"id":7,"genres":["macro"]}`)); err == nil {
		t.Error("Update(a genre that isn't there) error = nil, want one")
	}
}

func TestPublishedAndInFlightGiveEachPhotoItsGenres(t *testing.T) {
	f, c := newFakeGitHub(t)
	f.openPull(prBranch, map[string]string{
		photosDir + "a.json": "{\n  \"id\": 1\n}\n",
		streetFile:           `{"id":"street","name":"Street","description":"","photos":[1]}`,
	})
	got, err := c.InFlight(t.Context(), pullGH)
	if err != nil {
		t.Fatalf("InFlight() error = %v", err)
	}
	if len(got.Files) != 1 || !strings.Contains(string(got.Files[0].Data), `"genres": ["street"]`) {
		t.Errorf("InFlight() files = %+v, want a with street", got.Files)
	}
}

func TestDeletePhotoTakesItOutOfItsGenres(t *testing.T) {
	f, c := newFakeGitHub(t)
	f.openPull(prBranch, map[string]string{
		photosDir + "a.json": "{\n  \"id\": 1\n}\n",
		streetFile:           `{"id":"street","name":"Street","description":"","photos":[1, 2]}`,
	})
	if _, err := c.DeletePhoto(t.Context(), pullGH, photosDir+"a.json"); err != nil {
		t.Fatalf("DeletePhoto() error = %v", err)
	}
	if photos := genrePhotos(t, c, streetFile); !slices.Equal(photos, []int{2}) {
		t.Errorf("street lists %v, want the deleted photo taken out", photos)
	}
}

func TestAddPhotoGroupsAddsGenresToTheGenreFiles(t *testing.T) {
	f, c := newFakeGitHub(t)
	f.openPull(prBranch, map[string]string{
		photosDir + "a.json": "{\n  \"id\": 1,\n  \"albums\": [],\n  \"tags\": []\n}\n",
		photosDir + "b.json": "{\n  \"id\": 2,\n  \"albums\": [],\n  \"tags\": []\n}\n",
		streetFile:           `{"id":"street","name":"Street","description":"","photos":[2]}`,
	})
	got, err := c.AddPhotoGroups(t.Context(), pullGH, PhotoGroups{
		Paths: []string{photosDir + "a.json", photosDir + "b.json"}, Genres: []string{"street"},
	})
	if err != nil {
		t.Fatalf("AddPhotoGroups() error = %v", err)
	}
	// b was already in Street, so only a gets something new.
	if got.Files != 1 || len(got.Changes) != 1 || got.Changes[0].Path != streetFile {
		t.Errorf("AddPhotoGroups() = %+v, want only street.json changed for 1 photo", got)
	}
	if photos := genrePhotos(t, c, streetFile); !slices.Equal(photos, []int{1, 2}) {
		t.Errorf("street lists %v, want a added", photos)
	}
}

func TestRemoveTopLevel(t *testing.T) {
	for name, tc := range map[string]struct{ in, want string }{
		"middle": {"{\n  \"id\": 1,\n  \"genres\": [\n    \"a\"\n  ],\n  \"tags\": []\n}\n", "{\n  \"id\": 1,\n  \"tags\": []\n}\n"},
		"first":  {`{"genres":["a"],"id":1}`, `{"id":1}`},
		"last":   {`{"id":1,"genres":{"x":[1]}}`, `{"id":1}`},
		"nested": {`{"a":{"genres":[]},"id":1}`, `{"a":{"genres":[]},"id":1}`},
		"value":  {`{"title":"genres","id":1}`, `{"title":"genres","id":1}`},
	} {
		got, err := removeTopLevel([]byte(tc.in), "genres")
		if err != nil || string(got) != tc.want {
			t.Errorf("%s: removeTopLevel() = %s, %v; want %s", name, got, err, tc.want)
		}
	}
}

func TestPublishAddsTheNewPhotoToItsGenres(t *testing.T) {
	f, c := newFakeGitHub(t)
	f.openPull(prBranch, map[string]string{
		photosDir + "a.json": "{\n  \"id\": 4\n}\n",
		streetFile:           `{"id":"street","name":"Street","description":"","photos":[4]}`,
	})
	p := Photo{Name: "b", File: "b.jpg", Genres: []string{"street"}}
	got, err := c.Publish(t.Context(), pullGH, p)
	if err != nil {
		t.Fatalf("Publish() error = %v", err)
	}
	if strings.Contains(string(got.Data), "genres") || len(got.Changes) != 1 {
		t.Errorf("Publish() = %+v, want the genres in street.json, not the photo", got)
	}
	if photos := genrePhotos(t, c, streetFile); !slices.Equal(photos, []int{4, 5}) {
		t.Errorf("street lists %v, want the new photo, 5, added", photos)
	}
	p.Name, p.Genres = "c", []string{"macro"}
	if _, err := c.Publish(t.Context(), pullGH, p); err == nil {
		t.Error("Publish(a genre that isn't there) error = nil, want one")
	}
}
