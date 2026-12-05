package books

import (
	"strings"
	"testing"
)

// A book's Show on portfolio setting is kept on save, and left out when off.
func TestPhotoBookPortfolio(t *testing.T) {
	c := newBooks()
	if _, err := c.SavePhotoBook(PhotoBook{ID: "korea", Name: "Korea", Portfolio: true}); err != nil {
		t.Fatal(err)
	}
	if saved := staged(t, c, "books/korea.json"); !strings.Contains(saved, `"portfolio": true`) {
		t.Fatalf("saved = %s", saved)
	}
	if _, err := c.SavePhotoBook(PhotoBook{ID: "korea", Name: "Korea"}); err != nil {
		t.Fatal(err)
	}
	if saved := staged(t, c, "books/korea.json"); strings.Contains(saved, "\"portfolio\"") {
		t.Fatalf("saved = %s", saved)
	}
}
