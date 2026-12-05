package metadatagroups

import (
	"context"
	"net/http"
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// maxBody is the largest group the save route reads, as the host's photo data saves do.
const maxBody = 256 << 10

// saveTimeout is how long a save or removal may wait on GitHub, as the host's saves do.
const saveTimeout = 30 * time.Second

// server answers the plugin's routes.
type server struct {
	data plugin.Data
}

// addRoutes adds every route of the plugin to r.
func (s *server) addRoutes(r *plugin.Router) {
	r.HandleFunc("PUT /metadata-groups/{id}", s.handleSave)
	r.HandleFunc("DELETE /metadata-groups/{id}", s.handleDelete)
}

// handleSave saves the body as the path's group, new or replacing the one there, as a change
// waiting for Commit. It's refused with a 409 when another group of its field has its name, or
// its parent isn't another group of its field or is in it (Kind's Clash).
func (s *server) handleSave(w http.ResponseWriter, r *http.Request) {
	var body Group
	if !plugin.ReadJSON(w, r, &body, maxBody) {
		return
	}
	body.ID = r.PathValue("id")
	group, problem := valid(body)
	if problem != "" {
		plugin.WriteError(w, http.StatusBadRequest, problem)
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), saveTimeout)
	defer cancel()
	result, err := s.data.Save(ctx, Kind.Folder, group.ID, group)
	plugin.WriteResult(w, result, err, "Couldn't save the metadata group.")
}

// handleDelete removes the path's group as a change waiting for Commit. It's refused with a 409
// while other groups are in it (Kind's InUse).
func (s *server) handleDelete(w http.ResponseWriter, r *http.Request) {
	ctx, cancel := context.WithTimeout(r.Context(), saveTimeout)
	defer cancel()
	result, err := s.data.Delete(ctx, Kind.Folder, r.PathValue("id"))
	plugin.WriteResult(w, result, err, "Couldn't remove the metadata group.")
}
