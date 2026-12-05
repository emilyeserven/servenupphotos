package rawvsedited

import (
	"context"
	"encoding/json"
	"net/http"
	"slices"
	"strconv"
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// maxBody is the largest original the save route reads: its versions' addresses and a few dozen
// pixelated areas.
const maxBody = 64 << 10

// saveTimeout is how long a save may take to read the photo files and stage the original's file.
const saveTimeout = 30 * time.Second

// server answers the plugin's routes.
type server struct {
	data plugin.Data
}

// addRoutes adds every route of the plugin to r.
func (s *server) addRoutes(r *plugin.Router) {
	r.HandleFunc("PUT /raw-vs-edited/{id}", s.handleSave)
	r.HandleFunc("DELETE /raw-vs-edited/{id}", s.handleDelete)
}

// pathID is the photo ID in the path, or false once it has answered that it isn't one.
func pathID(w http.ResponseWriter, r *http.Request) (int, bool) {
	id, err := strconv.Atoi(r.PathValue("id"))
	if err != nil || id < 1 {
		plugin.WriteError(w, http.StatusBadRequest, "Photo IDs are whole numbers from 1, such as 12.")
		return 0, false
	}
	return id, true
}

// handleSave saves the body as the path's photo's unedited original, new or in place of the one
// it had, as a change waiting for Commit.
func (s *server) handleSave(w http.ResponseWriter, r *http.Request) {
	id, ok := pathID(w, r)
	if !ok {
		return
	}
	var o Original
	if !plugin.ReadJSON(w, r, &o, maxBody) {
		return
	}
	o.ID = id
	if problem := checkOriginal(o); problem != "" {
		plugin.WriteError(w, http.StatusBadRequest, problem)
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), saveTimeout)
	defer cancel()
	if !s.photoExists(ctx, w, id) {
		return
	}
	result, err := s.data.Save(ctx, Kind.Folder, fileID(id), o)
	plugin.WriteResult(w, result, err, "Couldn't save the unedited original.")
}

// handleDelete takes the path's photo's unedited original off it, as a change waiting for Commit.
// Its images stay in R2.
func (s *server) handleDelete(w http.ResponseWriter, r *http.Request) {
	id, ok := pathID(w, r)
	if !ok {
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), saveTimeout)
	defer cancel()
	result, err := s.data.Delete(ctx, Kind.Folder, fileID(id))
	plugin.WriteResult(w, result, err, "Couldn't remove the unedited original.")
}

// checkOriginal says what's wrong with an original to save, or "" when nothing is.
func checkOriginal(o Original) string {
	switch {
	case o.key() == "":
		return "The original needs the R2 key it was uploaded at, in images.key."
	case o.Width == nil || o.Height == nil || *o.Width <= 0 || *o.Height <= 0:
		return "The original needs its width and height in pixels."
	}
	return ""
}

// photoExists reports whether a photo file has id, as the next Commit will have them, or false
// once it has answered why not.
func (s *server) photoExists(ctx context.Context, w http.ResponseWriter, id int) bool {
	photos, err := s.data.Photos(ctx)
	if err != nil {
		plugin.WriteResult(w, nil, err, "Couldn't read the photo files.")
		return false
	}
	if !slices.Contains(photoIDs(photos), id) {
		plugin.WriteError(w, http.StatusNotFound, "No photo has ID "+fileID(id)+". Refresh to see the photos there are.")
		return false
	}
	return true
}

// photoIDs is the ID of every readable photo file.
func photoIDs(photos []json.RawMessage) []int {
	ids := make([]int, 0, len(photos))
	for _, raw := range photos {
		var p struct {
			ID int `json:"id"`
		}
		if json.Unmarshal(raw, &p) == nil && p.ID > 0 {
			ids = append(ids, p.ID)
		}
	}
	return ids
}
