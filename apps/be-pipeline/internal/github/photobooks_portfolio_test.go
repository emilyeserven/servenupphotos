package github

import (
	"strings"
	"testing"
)

// A book's Show on portfolio setting is kept on save, and left out when off.
func TestPhotoBookPortfolio(t *testing.T) {
	_, c := newMainRepo(t, map[string]string{})
	if _, err := c.SavePhotoBook(t.Context(), placesGH, PhotoBook{ID: "korea", Name: "Korea", Portfolio: true}); err != nil {
		t.Fatal(err)
	}
	if saved := staged(t, c, dataRoot+"/photobooks/korea.json"); !strings.Contains(saved, `"portfolio": true`) {
		t.Fatalf("saved = %s", saved)
	}
	if _, err := c.SavePhotoBook(t.Context(), placesGH, PhotoBook{ID: "korea", Name: "Korea"}); err != nil {
		t.Fatal(err)
	}
	if saved := staged(t, c, dataRoot+"/photobooks/korea.json"); strings.Contains(saved, "\"portfolio\"") {
		t.Fatalf("saved = %s", saved)
	}
}
