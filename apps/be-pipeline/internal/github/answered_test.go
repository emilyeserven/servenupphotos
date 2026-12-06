package github

import (
	"slices"
	"testing"
)

func TestPreviewAltTextOutsideThePick(t *testing.T) {
	_, c := bulkTagRepo(t, map[string]string{"a.json": `{}`, "b.json": `{}`})
	got, err := c.PreviewAltText(t.Context(), baseURLSettings, []string{photosDir + "a.json"}, `{"photos":[{"photo":" b ","altText":"Two cats."}]}`)
	if err != nil {
		t.Fatalf("PreviewAltText() error = %v", err)
	}
	want := []AltTextSuggestion{{Path: photosDir + "a.json", Name: "a"}, {Path: photosDir + "b.json", Name: "b", AltText: "Two cats."}}
	if !slices.Equal(got.Photos, want) || len(got.Unknown) != 0 {
		t.Errorf("PreviewAltText() = %+v, want %+v and nothing unknown", got, want)
	}
}

func TestFindPhotosByName(t *testing.T) {
	_, c := bulkTagRepo(t, map[string]string{"a.json": `{"city":"Kyoto"}`, "b.json": `{}`})
	got, err := c.FindPhotosByName(t.Context(), baseURLSettings, []string{"b", "a", "b", "", "zzz"})
	if err != nil {
		t.Fatalf("FindPhotosByName() error = %v", err)
	}
	if len(got.Photos) != 2 || got.Photos[0].Name != "b" || got.Photos[1].Name != "a" || string(got.Photos[1].Data) != `{"city":"Kyoto"}` {
		t.Errorf("Photos = %+v, want b then a, each once, with their data", got.Photos)
	}
	if !slices.Equal(got.Unknown, []string{"zzz"}) {
		t.Errorf("Unknown = %v, want zzz", got.Unknown)
	}
}
