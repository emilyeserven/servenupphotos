package books

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin/plugintest"
)

// send calls the plugin's route at path with body, as the BFF does.
func send(t *testing.T, data plugin.Data, method, path, body string) *httptest.ResponseRecorder {
	t.Helper()
	return plugintest.Serve(t, plugintest.Routes(ID, (&server{data: data}).addRoutes), method, path, body)
}

func TestSaveBookRoute(t *testing.T) {
	data := &plugintest.Data{}
	rec := send(t, data, http.MethodPut, "/books/korea", `{"id":"","name":" Korea ","template":"","pages":[]}`)
	if rec.Code != http.StatusOK {
		t.Fatalf("PUT /books/korea = %d %s", rec.Code, rec.Body)
	}
	book, ok := data.Entry.(PhotoBook)
	if data.Folder != "books" || data.ID != "korea" || !ok || book.Name != "Korea" {
		t.Errorf("saved %s/%s %+v, want books/korea named Korea", data.Folder, data.ID, data.Entry)
	}
	if rec := send(t, &plugintest.Data{}, http.MethodPut, "/books/Korea", `{"name":"Korea"}`); rec.Code != http.StatusBadRequest {
		t.Errorf("PUT /books/Korea = %d, want 400 for an ID with capitals", rec.Code)
	}
}

func TestSaveLayoutsRoute(t *testing.T) {
	data := &plugintest.Data{}
	if rec := send(t, data, http.MethodPut, "/books/layouts/standard", `{"id":"","layouts":[]}`); rec.Code != http.StatusOK {
		t.Fatalf("PUT /books/layouts/standard = %d %s", rec.Code, rec.Body)
	}
	if data.Folder != "books-layouts" || data.ID != "standard" {
		t.Errorf("saved %s/%s, want books-layouts/standard", data.Folder, data.ID)
	}
}

func TestDeleteBookRoute(t *testing.T) {
	data := &plugintest.Data{}
	rec := send(t, data, http.MethodDelete, "/books/korea", "")
	want := plugintest.Data{Folder: "books", ID: "korea", Deleted: true}
	if rec.Code != http.StatusOK || data.Folder+data.ID != want.Folder+want.ID || data.Deleted != want.Deleted {
		t.Errorf("DELETE /books/korea = %d %+v, want 200 and %+v", rec.Code, *data, want)
	}
	if rec := send(t, &plugintest.Data{}, http.MethodDelete, "/books/..", ""); rec.Code == http.StatusOK {
		t.Errorf("DELETE /books/.. = 200, want it refused")
	}
}

func TestWithoutPhoto(t *testing.T) {
	entry := json.RawMessage(`{"id":"korea","name":"Korea","template":"","pages":[{"id":"p1","layout":"full","title":null,"slots":[{"photo":"data/photos/a.json","caption":"Hi"}]}]}`)
	cleaned, changed := withoutPhoto(entry, plugin.DeletedPhoto{File: "data/photos/a.json", ID: 1})
	if !changed {
		t.Fatal("withoutPhoto() didn't change a book holding the photo")
	}
	if slot := cleaned.(PhotoBook).Pages[0].Slots[0]; slot.Photo != "" || slot.Caption != nil {
		t.Errorf("slot = %+v, want it emptied with its caption", slot)
	}
	if _, changed := withoutPhoto(entry, plugin.DeletedPhoto{File: "data/photos/b.json"}); changed {
		t.Error("withoutPhoto() changed a book without the photo")
	}
}

func TestKindsAreInTheScriptsList(t *testing.T) {
	plugintest.CheckKindsListed(t, ID, BooksKind, LayoutsKind)
}
