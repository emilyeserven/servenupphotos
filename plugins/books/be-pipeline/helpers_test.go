package books

import (
	"context"
	"encoding/json"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin/plugintest"
)

// testBooks saves books and the standard layouts as the plugin's routes do,
// checking them first, into a plugintest.Data.
type testBooks struct {
	data *plugintest.Data
}

func newBooks() *testBooks { return &testBooks{data: &plugintest.Data{}} }

// SavePhotoBook checks book and saves it as handleSaveBook does.
func (b *testBooks) SavePhotoBook(book PhotoBook) (any, error) {
	book, perr := validPhotoBook(book)
	if perr != nil {
		return nil, perr
	}
	return b.data.Save(context.Background(), BooksKind.Folder, book.ID, book)
}

// SaveStandardLayouts checks layouts and saves them as handleSaveLayouts does.
func (b *testBooks) SaveStandardLayouts(layouts StandardLayouts) (any, error) {
	layouts, perr := validStandardLayouts(layouts)
	if perr != nil {
		return nil, perr
	}
	return b.data.Save(context.Background(), LayoutsKind.Folder, layouts.ID, layouts)
}

// staged is the file last saved, as JSON, failing the test when it wasn't
// saved at path (<folder>/<id>.json).
func staged(t *testing.T, b *testBooks, path string) string {
	t.Helper()
	if got := b.data.Folder + "/" + b.data.ID + ".json"; got != path {
		t.Fatalf("saved %s, want %s", got, path)
	}
	out, err := json.MarshalIndent(b.data.Entry, "", "  ")
	if err != nil {
		t.Fatal(err)
	}
	return string(out)
}
