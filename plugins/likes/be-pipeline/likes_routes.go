package likes

import (
	"context"
	"net/http"
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// maxBody is the largest list the save route reads: ten thousand photo IDs
// and a name.
const maxBody = 256 << 10

// saveTimeout is how long a save or delete may wait on GitHub, as the host's
// saves do.
const saveTimeout = 30 * time.Second

// server answers the plugin's routes.
type server struct {
	data plugin.Data
	// now is the time a list is stamped as imported at.
	now func() time.Time
}

// addRoutes adds every route of the plugin to r.
func (s *server) addRoutes(r *plugin.Router) {
	r.HandleFunc("PUT /likes/{id}", s.handleSave)
	r.HandleFunc("DELETE /likes/{id}", s.handleDelete)
}

// handleSave saves the body as the path's person's list, replacing the one
// they sent before, as a change waiting for Commit.
func (s *server) handleSave(w http.ResponseWriter, r *http.Request) {
	var body Viewer
	if !plugin.ReadJSON(w, r, &body, maxBody) {
		return
	}
	body.ID = r.PathValue("id")
	v, problem := valid(body)
	if problem != "" {
		plugin.WriteError(w, http.StatusBadRequest, problem)
		return
	}
	v.ImportedAt = s.now().UTC().Format(time.RFC3339)
	ctx, cancel := context.WithTimeout(r.Context(), saveTimeout)
	defer cancel()
	result, err := s.data.Save(ctx, Kind.Folder, v.ID, v)
	plugin.WriteResult(w, result, err, "Couldn't save the viewer's likes.")
}

// handleDelete removes the path's person's list as a change waiting for
// Commit, when it's removed on the User Likes page.
func (s *server) handleDelete(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	if !validID(id) {
		plugin.WriteError(w, http.StatusBadRequest, "There's no viewer with that ID.")
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), saveTimeout)
	defer cancel()
	result, err := s.data.Delete(ctx, Kind.Folder, id)
	plugin.WriteResult(w, result, err, "Couldn't remove the viewer's likes.")
}
