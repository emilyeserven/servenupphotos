package photosets

import (
	"context"
	"net/http"
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// maxBody is the largest set the save route reads, as the host's photo data
// saves do.
const maxBody = 64 << 10

// saveTimeout is how long a save or removal may wait on GitHub, as the
// host's saves do.
const saveTimeout = 30 * time.Second

// server answers the plugin's routes.
type server struct {
	data plugin.Data
}

// addRoutes adds every route of the plugin to r.
func (s *server) addRoutes(r *plugin.Router) {
	r.HandleFunc("PUT /photo-sets/{id}", s.handleSave)
	r.HandleFunc("DELETE /photo-sets/{id}", s.handleDelete)
}

// handleSave saves the body as the path's Photo Set, new or replacing the
// one there, as a change waiting for Commit. It's refused with a 409 when one
// of its photos is already in another set (Kind's Clash).
func (s *server) handleSave(w http.ResponseWriter, r *http.Request) {
	var body Set
	if !plugin.ReadJSON(w, r, &body, maxBody) {
		return
	}
	body.ID = r.PathValue("id")
	set, problem := valid(body)
	if problem != "" {
		plugin.WriteError(w, http.StatusBadRequest, problem)
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), saveTimeout)
	defer cancel()
	result, err := s.data.Save(ctx, Kind.Folder, set.ID, set)
	plugin.WriteResult(w, result, err, "Couldn't save the Photo Set.")
}

// handleDelete removes the path's Photo Set as a change waiting for Commit,
// so the map shows its photos on their own again. The photos stay as they
// are.
func (s *server) handleDelete(w http.ResponseWriter, r *http.Request) {
	ctx, cancel := context.WithTimeout(r.Context(), saveTimeout)
	defer cancel()
	result, err := s.data.Delete(ctx, Kind.Folder, r.PathValue("id"))
	plugin.WriteResult(w, result, err, "Couldn't remove the Photo Set.")
}
