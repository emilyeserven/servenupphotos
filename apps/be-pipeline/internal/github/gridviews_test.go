package github

import (
	"errors"
	"net/http"
	"strings"
	"testing"
)

func TestSaveGridView(t *testing.T) {
	_, c := newMainRepo(t, map[string]string{})
	if _, err := c.SaveGridView(t.Context(), placesGH, "natural", false); err != nil {
		t.Fatalf("SaveGridView() error = %v", err)
	}
	if saved := staged(t, c, dataRoot+"/grid-views/natural.json"); !strings.Contains(saved, `"enabled": false`) {
		t.Errorf("saved %s", saved)
	}
	_, err := c.SaveGridView(t.Context(), placesGH, "list", false)
	var perr *PublishError
	if !errors.As(err, &perr) || perr.Status != http.StatusNotFound {
		t.Errorf("SaveGridView(list) error = %v, want 404", err)
	}
}

func TestGridViewsReadsTheStage(t *testing.T) {
	_, c := newMainRepo(t, map[string]string{})
	if _, err := c.SaveGridView(t.Context(), placesGH, "table", false); err != nil {
		t.Fatalf("SaveGridView() error = %v", err)
	}
	got, err := c.GridViews(t.Context(), placesGH)
	if err != nil {
		t.Fatalf("GridViews() error = %v", err)
	}
	want := []GridViewSwitch{{"square", true}, {"natural", true}, {"table", false}}
	if len(got.Views) != len(want) {
		t.Fatalf("GridViews() = %+v, want %+v", got.Views, want)
	}
	for i := range want {
		if got.Views[i] != want[i] {
			t.Errorf("GridViews()[%d] = %+v, want %+v", i, got.Views[i], want[i])
		}
	}
}
