package relatedphotos

import (
	"context"
	"encoding/json"
	"net/http"
	"reflect"
	"strconv"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// maxBody is the largest set of picks the save route reads: six IDs and their notes.
const maxBody = 16 << 10

// server answers the plugin's routes.
type server struct {
	data plugin.Data
}

// addRoutes adds every route of the plugin to r.
func (s *server) addRoutes(r *plugin.Router) {
	r.HandleFunc("POST /related-photos/find", s.handleFind)
	r.HandleFunc("PUT /related-photos/{id}", s.handleSavePicks)
}

// handleFind works out every photo's most related photos and saves their IDs in each photo's
// file, as changes waiting for Commit. It answers how many photos were compared ("photoFiles")
// with the files saved, or 409 when every list is already up to date.
func (s *server) handleFind(w http.ResponseWriter, r *http.Request) {
	ctx, cancel := context.WithTimeout(r.Context(), findTimeout)
	defer cancel()
	photos, saved, ok := s.read(ctx, w)
	if !ok {
		return
	}
	files := foundFiles(readPhotos(photos), saved)
	if len(files) == 0 {
		plugin.WriteError(w, http.StatusConflict, "Every photo's related photos are already up to date, so there's nothing to change.")
		return
	}
	compared := len(readPhotos(photos))
	result, err := s.data.SaveAll(ctx, Kind.Folder, files)
	plugin.WriteResult(w, withPhotoFiles(result, compared), err, "Couldn't save the related photos.")
}

// withPhotoFiles is SaveAll's answer with "photoFiles", how many photos were compared, added to
// it, or the answer as it was when it isn't a JSON object.
func withPhotoFiles(result any, compared int) any {
	b, err := json.Marshal(result)
	var fields map[string]any
	if err != nil || json.Unmarshal(b, &fields) != nil || fields == nil {
		return result
	}
	fields["photoFiles"] = compared
	return fields
}

// handleSavePicks saves the body as the path's photo's picks, keeping the photos found for it, as
// a change waiting for Commit.
func (s *server) handleSavePicks(w http.ResponseWriter, r *http.Request) {
	self, err := strconv.Atoi(r.PathValue("id"))
	if err != nil || self < 1 {
		plugin.WriteError(w, http.StatusBadRequest, "Photo IDs are whole numbers from 1, such as 12.")
		return
	}
	var picks Picks
	if !plugin.ReadJSON(w, r, &picks, maxBody) {
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), findTimeout)
	defer cancel()
	photos, saved, ok := s.read(ctx, w)
	if !ok {
		return
	}
	notes, problem := checkPicks(self, picks, photoIDs(readPhotos(photos)))
	if problem != "" {
		plugin.WriteError(w, http.StatusBadRequest, problem)
		return
	}
	before, found := saved[self]
	if !found {
		before = emptyRelated(self)
	}
	after := withPicks(before, picks, notes)
	if found && reflect.DeepEqual(before, after) {
		plugin.WriteError(w, http.StatusConflict, "Those picks are already saved, so there's nothing to change.")
		return
	}
	result, err := s.data.Save(ctx, Kind.Folder, fileID(self), after)
	plugin.WriteResult(w, result, err, "Couldn't save the picked photos.")
}

// read is every photo file and the kind's files by photo ID, as the next Commit will have them,
// or false once it has answered why it couldn't read them.
func (s *server) read(ctx context.Context, w http.ResponseWriter) ([]json.RawMessage, map[int]Related, bool) {
	photos, err := s.data.Photos(ctx)
	if err != nil {
		plugin.WriteResult(w, nil, err, "Couldn't read the photo files.")
		return nil, nil, false
	}
	files, err := s.data.List(ctx, Kind.Folder)
	if err != nil {
		plugin.WriteResult(w, nil, err, "Couldn't read the related photos.")
		return nil, nil, false
	}
	return photos, readRelated(files), true
}
