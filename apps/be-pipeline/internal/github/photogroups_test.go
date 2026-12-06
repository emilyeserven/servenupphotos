package github

import (
	"encoding/json"
	"errors"
	"slices"
	"strings"
	"testing"
)

func TestAddPhotoGroups(t *testing.T) {
	const dir = "apps/portfolio/src/data/photos/"
	repo := &baseURLRepo{
		pull:  true,
		files: map[string]string{"B.json": `{"id":2,"file":"B.jpg"}`, "C.json": `{"id":3,"file":"C.jpg"}`},
		other: map[string]string{"albums/seoul.json": `{"id":"seoul","name":"Seoul","description":"","photos":[3]}`},
	}
	got, err := repo.start(t).AddPhotoGroups(t.Context(), baseURLSettings, PhotoGroups{
		Paths: []string{dir + "B.json", dir + "C.json"}, Albums: []string{"seoul"},
	})
	if err != nil {
		t.Fatalf("AddPhotoGroups() error = %v", err)
	}
	// C was in seoul already, so only B is new to it.
	if got.Files != 1 || got.PullRequestNumber != 1 || len(got.Changes) != 1 {
		t.Errorf("AddPhotoGroups() = %+v, want 1 photo and the album file pending for the pull request", got)
	}
	staged := repo.staged(t)
	var album struct{ Photos []int }
	if len(staged) != 1 || json.Unmarshal([]byte(staged[dataRoot+"/albums/seoul.json"]), &album) != nil || !slices.Equal(album.Photos, []int{2, 3}) {
		t.Errorf("pending = %v, want only seoul.json, listing photos 2 and 3", staged)
	}
}

func TestAddPhotoGroupsErrors(t *testing.T) {
	const dir = "apps/portfolio/src/data/photos/"
	tests := []struct {
		name string
		add  PhotoGroups
		want string
	}{
		{"no photos", PhotoGroups{Albums: []string{"seoul"}}, "Choose the photos"},
		{"nothing to add", PhotoGroups{Paths: []string{dir + "B.json"}}, "Choose albums, tags or genres"},
		{"bad ID", PhotoGroups{Paths: []string{dir + "B.json"}, Tags: []string{"Not An ID"}}, "isn't an album, tag or genre ID"},
		{"listed twice", PhotoGroups{Paths: []string{dir + "B.json", dir + "B.json"}, Tags: []string{"a"}}, "more than once"},
		{"not a photo file", PhotoGroups{Paths: []string{dir + "D.json"}, Tags: []string{"a"}}, "D.json isn't a photo file"},
		{"no photo ID", PhotoGroups{Paths: []string{dir + "B.json"}, Albums: []string{"seoul"}}, "has no photo ID"},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			repo := &baseURLRepo{pull: true, files: map[string]string{"B.json": photoB}}
			_, err := repo.start(t).AddPhotoGroups(t.Context(), baseURLSettings, tt.add)
			var perr *PublishError
			if !errors.As(err, &perr) || !strings.Contains(perr.Message, tt.want) {
				t.Errorf("AddPhotoGroups() error = %v, want one containing %q", err, tt.want)
			}
			if staged := repo.staged(t); len(staged) != 0 {
				t.Errorf("pending = %v, want nothing", staged)
			}
		})
	}
}
