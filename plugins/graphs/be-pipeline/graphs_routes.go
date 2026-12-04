package graphs

import (
	"context"
	"net/http"
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// maxBody is the largest preset the save route reads, as the host's photo
// data saves do.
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
	r.HandleFunc("PUT /graphs/{id}", s.handleSave)
	r.HandleFunc("DELETE /graphs/{id}", s.handleDelete)
}

// handleSave saves the body as the path's graph preset or preset group, new
// or replacing the one there, as a change waiting for Commit. It's refused
// with a 409 when its group isn't a saved preset group, or when a group with
// presets in it is made a preset (Kind's Clash).
func (s *server) handleSave(w http.ResponseWriter, r *http.Request) {
	var body Preset
	if !plugin.ReadJSON(w, r, &body, maxBody) {
		return
	}
	body.ID = r.PathValue("id")
	preset, problem := valid(body)
	if problem != "" {
		plugin.WriteError(w, http.StatusBadRequest, problem)
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), saveTimeout)
	defer cancel()
	result, err := s.data.Save(ctx, Kind.Folder, preset.ID, preset)
	plugin.WriteResult(w, result, err, "Couldn't save the graph preset.")
}

// handleDelete removes the path's graph preset or preset group as a change
// waiting for Commit. A group that still has presets in it is refused with a
// 409 (Kind's InUse).
func (s *server) handleDelete(w http.ResponseWriter, r *http.Request) {
	ctx, cancel := context.WithTimeout(r.Context(), saveTimeout)
	defer cancel()
	result, err := s.data.Delete(ctx, Kind.Folder, r.PathValue("id"))
	plugin.WriteResult(w, result, err, "Couldn't remove the graph preset.")
}
