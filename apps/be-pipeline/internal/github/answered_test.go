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
