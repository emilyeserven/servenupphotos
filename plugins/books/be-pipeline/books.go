package books

import (
	"encoding/json"
	"fmt"
	"net/http"
	"regexp"
	"unicode/utf8"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// BooksKind is the photo books themselves: one file per book, books/<id>.json, which Commit
// combines into BOOKS.json, and which a deleted photo is taken out of. Its key stays
// "photobooks", as the API's answers named the books before they were a plugin.
var BooksKind = plugin.DataKind{Key: "photobooks", Name: "photo book", Folder: ID, AllFile: "BOOKS.json", WithoutPhoto: withoutPhoto}

// LayoutsKind is the standard layouts every photo book can use: the one file
// books-layouts/standard.json, which Commit combines into BOOKSLAYOUTS.json. Its key stays
// "booklayouts", as the API's answers named it before it was a plugin.
var LayoutsKind = plugin.DataKind{Key: "booklayouts", Name: "standard layouts file", Folder: ID + "-layouts", AllFile: "BOOKSLAYOUTS.json"}

// maxEntryTextLength is the most characters a book's name, template, album
// or other short text may have, as the host's other photo data files allow.
const maxEntryTextLength = 200

// maxID is the longest a book's ID may be, as the host's other photo data
// files' IDs are.
const maxID = 100

// idPattern is a book's ID: lowercase letters and numbers, with single
// dashes between words, as the host's other photo data files' IDs are.
var idPattern = regexp.MustCompile(`^[a-z0-9]+(-[a-z0-9]+)*$`)

// saveError is why a book or the standard layouts can't be saved: the status
// to answer with and the message the Photo Book page shows.
type saveError struct {
	Status  int
	Message string
}

func (e *saveError) Error() string { return e.Message }

// publishErr is a saveError with status and the message format fills in.
func publishErr(status int, format string, args ...any) *saveError {
	return &saveError{Status: status, Message: fmt.Sprintf(format, args...)}
}

// validEntryID checks a file's ID, naming its kind, such as "photo book", in
// the message when it isn't one.
func validEntryID(kind, id string) *saveError {
	if len(id) > maxID || !idPattern.MatchString(id) {
		return publishErr(http.StatusBadRequest,
			"Use a %s ID of up to %d lowercase letters and numbers, with single dashes between words.", kind, maxID)
	}
	return nil
}

// tooLongEntryText reports whether s is longer than a book's short text can be.
func tooLongEntryText(s string) bool {
	return utf8.RuneCountInString(s) > maxEntryTextLength
}

// withoutPhoto empties each of a book's places that holds the photo being
// deleted, with its caption, and reports whether any did.
func withoutPhoto(entry json.RawMessage, photo plugin.DeletedPhoto) (any, bool) {
	var book PhotoBook
	if photo.File == "" || json.Unmarshal(entry, &book) != nil {
		return nil, false
	}
	changed := false
	for _, page := range book.Pages {
		for i := range page.Slots {
			if page.Slots[i].Photo == photo.File {
				page.Slots[i] = PhotoBookSlot{}
				changed = true
			}
		}
	}
	return book, changed
}
