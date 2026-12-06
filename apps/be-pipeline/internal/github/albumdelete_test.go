package github

import (
	"errors"
	"net/http"
	"strings"
	"testing"
)

// albumTreeRepo starts a fake repo whose photo data pull request has the albums
// asia, korea (in asia, with an order, covers and a layout) and seoul (in
// korea), and photos 1 and 2 in korea, 1 in asia too and 3 in seoul, each
// album file listing its photos.
func albumTreeRepo(t *testing.T) (*fakeGitHub, *Client) {
	t.Helper()
	f, c := newFakeGitHub(t)
	f.openPull(prBranch, map[string]string{
		photosDir + "ALLPHOTOS.json":   "[]\n",
		photosDir + "a.json":           "{\n  \"id\": 1\n}\n",
		photosDir + "b.json":           "{\n  \"id\": 2\n}\n",
		photosDir + "c.json":           "{\n  \"id\": 3\n}\n",
		dataRoot + "/albums/asia.json": "{\n  \"id\": \"asia\",\n  \"name\": \"Asia\",\n  \"parent\": null,\n  \"photos\": [1]\n}\n",
		dataRoot + "/albums/korea.json": "{\n  \"id\": \"korea\",\n  \"name\": \"Korea\",\n  \"parent\": \"asia\",\n  \"photos\": [1, 2],\n" +
			"  \"photoOrder\": [2, 1],\n  \"covers\": [1],\n" +
			"  \"layout\": [{\"textAbove\":\"\",\"photos\":[1],\"textBelow\":\"\"},{\"textAbove\":\"Day two\",\"photos\":[1,2],\"textBelow\":\"\"}]\n}\n",
		dataRoot + "/albums/seoul.json": "{\n  \"id\": \"seoul\",\n  \"name\": \"Seoul\",\n  \"parent\": \"korea\",\n  \"photos\": [3]\n}\n",
	})
	return f, c
}

func TestDeleteAlbum(t *testing.T) {
	f, c := albumTreeRepo(t)
	got, err := c.DeleteAlbum(t.Context(), baseURLSettings, "korea")
	if err != nil {
		t.Fatalf("DeleteAlbum() error = %v", err)
	}
	if got.Photos != 2 || got.Reparented != 1 {
		t.Errorf("DeleteAlbum() = %+v, want 2 photos and 1 album moved", got)
	}
	if w := f.writes(); len(w) != 0 {
		t.Errorf("DeleteAlbum() wrote to GitHub: %v", w)
	}
	if korea, ok := stagedContent(t, c, dataRoot+"/albums/korea.json"); !ok || !korea.Deleted {
		t.Errorf("korea.json = %+v, want deleted", korea)
	}
	if seoul, _ := stagedContent(t, c, dataRoot+"/albums/seoul.json"); !strings.Contains(seoul.Content, `"parent": "asia"`) {
		t.Errorf("seoul.json = %q, want it moved up into asia", seoul.Content)
	}
	for _, name := range []string{"a.json", "b.json", "c.json"} {
		if _, ok := stagedContent(t, c, photosDir+name); ok {
			t.Errorf("%s changed, want the photo files left alone", name)
		}
	}
	if _, ok := stagedContent(t, c, dataRoot+"/albums/asia.json"); ok {
		t.Error("asia.json changed, want photo 1 kept in asia")
	}

	_, err = c.DeleteAlbum(t.Context(), baseURLSettings, "korea")
	var perr *PublishError
	if !errors.As(err, &perr) || perr.Status != http.StatusNotFound {
		t.Errorf("DeleteAlbum(again) error = %v, want not found", err)
	}
}

func TestRemoveAlbumPhotos(t *testing.T) {
	f, c := albumTreeRepo(t)
	got, err := c.RemoveAlbumPhotos(t.Context(), baseURLSettings, "korea", []int{1})
	if err != nil {
		t.Fatalf("RemoveAlbumPhotos() error = %v", err)
	}
	if got.Photos != 1 {
		t.Errorf("RemoveAlbumPhotos() = %+v, want 1 photo", got)
	}
	if w := f.writes(); len(w) != 0 {
		t.Errorf("RemoveAlbumPhotos() wrote to GitHub: %v", w)
	}
	if _, ok := stagedContent(t, c, photosDir+"a.json"); ok {
		t.Error("a.json changed, want the photo files left alone")
	}
	korea, _ := stagedContent(t, c, dataRoot+"/albums/korea.json")
	for _, want := range []string{`"photos": [2]`, `"photoOrder": [2]`, `"covers": []`, `"layout": [{"textAbove":"Day two","photos":[2],"textBelow":""}]`} {
		if !strings.Contains(korea.Content, want) {
			t.Errorf("korea.json = %q, want %s", korea.Content, want)
		}
	}
	if _, ok := stagedContent(t, c, photosDir+"b.json"); ok {
		t.Error("b.json changed, want it kept in korea")
	}
}

func TestRemoveAlbumPhotosRefuses(t *testing.T) {
	_, c := albumTreeRepo(t)
	tests := []struct {
		name   string
		album  string
		ids    []int
		status int
	}{
		{"no photos", "korea", nil, http.StatusBadRequest},
		{"listed twice", "korea", []int{1, 1}, http.StatusBadRequest},
		{"no such photo", "korea", []int{9}, http.StatusNotFound},
		{"only in a sub-album", "korea", []int{3}, http.StatusConflict},
		{"no such album", "peru", []int{1}, http.StatusNotFound},
	}
	for _, tt := range tests {
		_, err := c.RemoveAlbumPhotos(t.Context(), baseURLSettings, tt.album, tt.ids)
		var perr *PublishError
		if !errors.As(err, &perr) || perr.Status != tt.status {
			t.Errorf("RemoveAlbumPhotos(%s) error = %v, want status %d", tt.name, err, tt.status)
		}
	}
}
