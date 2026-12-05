package plugin

import (
	"context"
	"encoding/json"
	"net/http"
	"time"
)

// entrySaveTimeout is how long an entry's save or removal may wait on GitHub,
// as the host's saves do.
const entrySaveTimeout = 30 * time.Second

// EntryRoutes are the save and remove routes of a kind a plugin keeps one
// file per entry, such as Metadata Groups' groups: `PUT <Path>/{id}` saves
// the body as the entry with the path's ID, and `DELETE <Path>/{id}` removes
// it, each as a change waiting for Commit. The kind's Clash and InUse refuse
// one with a 409.
//
// > Frontend analogy: it's like a small factory that makes the create and
// delete mutations of a REST resource from its URL and its validator.
type EntryRoutes[T any] struct {
	Data Data
	Kind DataKind
	// Path is where the routes are, such as "/metadata-groups".
	Path string
	// What names one entry in an error message, such as "metadata group".
	What string
	// MaxBody is the largest entry the save route reads, in bytes.
	MaxBody int64
	// Valid is the entry to save from the body and the path's ID, or why it
	// can't be saved, answered with a 400.
	Valid func(body T, id string) (T, string)
}

// Add adds the save and remove routes to r.
func (e EntryRoutes[T]) Add(r *Router) {
	r.HandleFunc("PUT "+e.Path+"/{id}", e.save)
	r.HandleFunc("DELETE "+e.Path+"/{id}", e.remove)
}

func (e EntryRoutes[T]) save(w http.ResponseWriter, r *http.Request) {
	var body T
	if !ReadJSON(w, r, &body, e.MaxBody) {
		return
	}
	id := r.PathValue("id")
	entry, problem := e.Valid(body, id)
	if problem != "" {
		WriteError(w, http.StatusBadRequest, problem)
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), entrySaveTimeout)
	defer cancel()
	result, err := e.Data.Save(ctx, e.Kind.Folder, id, entry)
	WriteResult(w, result, err, "Couldn't save the "+e.What+".")
}

func (e EntryRoutes[T]) remove(w http.ResponseWriter, r *http.Request) {
	ctx, cancel := context.WithTimeout(r.Context(), entrySaveTimeout)
	defer cancel()
	result, err := e.Data.Delete(ctx, e.Kind.Folder, r.PathValue("id"))
	WriteResult(w, result, err, "Couldn't remove the "+e.What+".")
}

// ParseEntries is the entries in files that can be read as T and that keep
// accepts, such as those with an ID, skipping the rest.
func ParseEntries[T any](files []json.RawMessage, keep func(T) bool) []T {
	var out []T
	for _, raw := range files {
		var entry T
		if json.Unmarshal(raw, &entry) == nil && keep(entry) {
			out = append(out, entry)
		}
	}
	return out
}
