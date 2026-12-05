package books

import (
	"context"
	"net/http"
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
	"github.com/emilyeserven/servenupphotos/plugins/books/be-pipeline/bookpdf"
)

// saveTimeout is how long a save or delete may wait on GitHub, as the host's
// saves do.
const saveTimeout = 30 * time.Second

// maxBookBytes is the largest photo book or standard layouts file the save
// routes read.
const maxBookBytes = 8 << 20

// server answers the plugin's save routes.
type server struct {
	data plugin.Data
}

// addRoutes adds every route of the plugin to r: saving and removing a book,
// saving the standard layouts, and making a book's PDF and spread images.
func (s *server) addRoutes(r *plugin.Router) {
	r.HandleFunc("PUT /books/layouts/{id}", s.handleSaveLayouts)
	r.HandleFunc("PUT /books/{id}", s.handleSaveBook)
	r.HandleFunc("DELETE /books/{id}", s.handleDeleteBook)
	pdfs := newPdfProgress()
	r.HandleFunc("POST /books/{id}/pdf", handleBookPdf(pdfs, bookpdf.Make))
	r.HandleFunc("GET /books/{id}/pdf/progress", handleBookPdfProgress(pdfs))
	r.HandleFunc("POST /books/{id}/spread-image", handleSpreadImage(bookpdf.Image))
	images := newPdfProgress()
	r.HandleFunc("POST /books/{id}/spread-images", handleSpreadImages(images, bookpdf.Images))
	r.HandleFunc("GET /books/{id}/spread-images/progress", handleBookPdfProgress(images))
}

// handleSaveBook saves the body as the path's photo book, new or replacing
// the one there, as a change waiting for Commit.
func (s *server) handleSaveBook(w http.ResponseWriter, r *http.Request) {
	var body PhotoBook
	if !plugin.ReadJSON(w, r, &body, maxBookBytes) {
		return
	}
	body.ID = r.PathValue("id")
	book, perr := validPhotoBook(body)
	s.save(w, r, BooksKind.Folder, book.ID, book, perr, "Couldn't save the photo book.")
}

// handleDeleteBook removes the path's photo book as a change waiting for
// Commit.
func (s *server) handleDeleteBook(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	if perr := validEntryID(BooksKind.Name, id); perr != nil {
		plugin.WriteError(w, perr.Status, perr.Message)
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), saveTimeout)
	defer cancel()
	result, err := s.data.Delete(ctx, BooksKind.Folder, id)
	plugin.WriteResult(w, result, err, "Couldn't remove the photo book.")
}

// handleSaveLayouts saves the body as the photo books' standard layouts file,
// as a change waiting for Commit.
func (s *server) handleSaveLayouts(w http.ResponseWriter, r *http.Request) {
	var body StandardLayouts
	if !plugin.ReadJSON(w, r, &body, maxBookBytes) {
		return
	}
	body.ID = r.PathValue("id")
	layouts, perr := validStandardLayouts(body)
	s.save(w, r, LayoutsKind.Folder, layouts.ID, layouts, perr, "Couldn't save the standard layouts.")
}

// save answers perr when the file didn't pass its checks, and otherwise saves
// entry as <folder>/<id>.json as a change waiting for Commit.
func (s *server) save(w http.ResponseWriter, r *http.Request, folder, id string, entry any, perr *saveError, failure string) {
	if perr != nil {
		plugin.WriteError(w, perr.Status, perr.Message)
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), saveTimeout)
	defer cancel()
	result, err := s.data.Save(ctx, folder, id, entry)
	plugin.WriteResult(w, result, err, failure)
}

// withBody reads the request's JSON body, up to limit bytes, and calls do with
// it; when it can't be read, ReadJSON has answered 400.
func withBody[T any](limit int64, do func(w http.ResponseWriter, r *http.Request, body T)) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var body T
		if plugin.ReadJSON(w, r, &body, limit) {
			do(w, r, body)
		}
	}
}
