package github

import (
	"encoding/json"
	"testing"
)

func TestDataCounts(t *testing.T) {
	_, c := newMainRepo(t, map[string]string{
		dataRoot + "/albums/japan.json":  `{"id": "japan"}`,
		dataRoot + "/albums/paris.json":  `{"id": "paris"}`,
		dataRoot + "/albums/broken.json": `not json`,
		dataRoot + "/photos/a.json":      `{"id": 1, "spotlightZones": ["homepage"], "reEdit": null}`,
		dataRoot + "/photos/b.json":      `{"id": 2, "spotlightZones": [], "reEdit": {"reason": "crop"}}`,
		dataRoot + "/photos/c.json":      `{"id": 3}`,
	})
	got, err := c.DataCounts(t.Context(), placesGH, []string{"albums", "places", "not-a-kind"}, []string{"spotlightZones", "reEdit", "missing"})
	if err != nil {
		t.Fatalf("DataCounts() error = %v", err)
	}
	// The broken album file can't be read, so it isn't counted.
	if got.Files["albums"] != 2 || got.Files["places"] != 0 || got.Files["not-a-kind"] != 0 {
		t.Errorf("Files = %v, want albums 2, places 0, not-a-kind 0", got.Files)
	}
	if got.Photos["spotlightZones"] != 1 || got.Photos["reEdit"] != 1 || got.Photos["missing"] != 0 {
		t.Errorf("Photos = %v, want spotlightZones 1, reEdit 1, missing 0", got.Photos)
	}
}

func TestHasValue(t *testing.T) {
	for raw, want := range map[string]bool{
		``: false, `null`: false, `[]`: false, `[ ]`: false, `{}`: false, `""`: false, `false`: false, `0`: false,
		`["a"]`: true, `{"x": 1}`: true, `"a"`: true, `true`: true, `3`: true,
	} {
		if got := hasValue(json.RawMessage(raw)); got != want {
			t.Errorf("hasValue(%q) = %v, want %v", raw, got, want)
		}
	}
}
