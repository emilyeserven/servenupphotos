package github

import (
	"encoding/json"
	"strings"
	"testing"
)

func TestSaveEntries(t *testing.T) {
	_, c := newMainRepo(t, map[string]string{
		dataRoot + "/places/same.json": "{\n  \"id\": \"same\"\n}\n",
	})
	got, err := c.SaveEntries(t.Context(), placesGH, Places, map[string]any{
		"same": map[string]string{"id": "same"},
		"new":  map[string]string{"id": "new"},
	})
	if err != nil {
		t.Fatalf("SaveEntries() error = %v", err)
	}
	// The file that already had that content is left out.
	if got.Saved != 1 || len(got.Changes) != 1 || pendingCount(t, c) != 1 {
		t.Errorf("saved %d (%d changes, %d pending), want 1", got.Saved, len(got.Changes), pendingCount(t, c))
	}
	if s := staged(t, c, dataRoot+"/places/new.json"); s != "{\n  \"id\": \"new\"\n}\n" {
		t.Errorf("new.json = %q, want it saved", s)
	}
	none, err := c.SaveEntries(t.Context(), placesGH, Places, map[string]any{"same": map[string]string{"id": "same"}})
	if err != nil || none.Saved != 0 {
		t.Errorf("SaveEntries() of unchanged files = %d, %v; want 0 and no error", none.Saved, err)
	}
	removed, err := c.SaveEntries(t.Context(), placesGH, Places, map[string]any{"same": nil, "never": nil})
	if err != nil || removed.Saved != 1 || removed.Changes[0].After != nil {
		t.Errorf("SaveEntries() of nil entries = %+v, %v; want same.json removed and nothing for one that isn't there", removed, err)
	}
}

func TestSaveEntriesRemovesNil(t *testing.T) {
	_, c := newMainRepo(t, map[string]string{
		dataRoot + "/places/gone.json": "{\n  \"id\": \"gone\"\n}\n",
	})
	got, err := c.SaveEntries(t.Context(), placesGH, Places, map[string]any{"gone": nil, "never": nil})
	if err != nil {
		t.Fatalf("SaveEntries() error = %v", err)
	}
	// Only the file that's there is removed; a nil entry with no file changes nothing.
	if got.Saved != 1 || len(got.Changes) != 1 || got.Changes[0].After != nil {
		t.Errorf("SaveEntries() = %+v, want gone.json removed", got)
	}
}

func TestPhotoFiles(t *testing.T) {
	_, c := newMainRepo(t, map[string]string{
		dataRoot + "/photos/a.json":      `{"id": 1}`,
		dataRoot + "/photos/broken.json": `not json`,
	})
	got, err := c.PhotoFiles(t.Context(), placesGH)
	if err != nil {
		t.Fatalf("PhotoFiles() error = %v", err)
	}
	if len(got) != 1 || !strings.Contains(string(got[0]), `"id": 1`) || !json.Valid(got[0]) {
		t.Errorf("PhotoFiles() = %s, want only a.json", got)
	}
}
