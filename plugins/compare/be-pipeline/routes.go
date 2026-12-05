package compare

import (
	"context"
	"encoding/json"
	"net/http"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// maxBody is the largest set of marks the save route reads: a few thousand
// photos' marks, as Autogroup may change at once.
const maxBody = 2 << 20

// server answers the plugin's routes.
type server struct {
	data plugin.Data
}

// addRoutes adds every route of the plugin to r.
func (s *server) addRoutes(r *plugin.Router) {
	r.HandleFunc("PUT /compare/marks", s.handleSaveMarks)
	r.HandleFunc("POST /compare/near-duplicates", s.handleFindNearDuplicates)
}

// marksBody is what the save route reads: the marks to save, one per photo.
type marksBody struct {
	Marks []Mark `json:"marks"`
}

// handleSaveMarks saves each photo's marks in the body, replacing its file,
// all as one change waiting for Commit, such as every photo of a finished
// group at once.
func (s *server) handleSaveMarks(w http.ResponseWriter, r *http.Request) {
	var body marksBody
	if !plugin.ReadJSON(w, r, &body, maxBody) {
		return
	}
	if len(body.Marks) == 0 {
		plugin.WriteError(w, http.StatusBadRequest, "Send at least one photo's marks.")
		return
	}
	files := map[string]any{}
	for _, m := range body.Marks {
		saved, problem := valid(m)
		if problem != "" {
			plugin.WriteError(w, http.StatusBadRequest, problem)
			return
		}
		files[fileID(saved.ID)] = saved
	}
	ctx, cancel := context.WithTimeout(r.Context(), saveTimeout)
	defer cancel()
	result, err := s.data.SaveAll(ctx, Kind.Folder, files)
	plugin.WriteResult(w, result, err, "Couldn't save the compare groups.")
}

// handleFindNearDuplicates puts each set of photos that look nearly the same,
// by their perceptual hashes, in a compare group, as changes waiting for
// Commit. A photo already in a group stays in it, and unselected photos are
// left out. It answers how many photos were looked through ("photos") and the
// groups that gained photos ("groups") with the files saved, or with no files
// when there was nothing to group.
func (s *server) handleFindNearDuplicates(w http.ResponseWriter, r *http.Request) {
	ctx, cancel := context.WithTimeout(r.Context(), saveTimeout)
	defer cancel()
	photos, marks, err := s.read(ctx)
	if err != nil {
		plugin.WriteResult(w, nil, err, "Couldn't read the photos and their compare groups.")
		return
	}
	near := nearPhotos(photos, marks, 0)
	files, groups := groupAll(near, marks)
	fields := map[string]any{"photos": len(near), "groups": groups}
	if len(files) == 0 {
		fields["saved"] = 0
		plugin.WriteJSON(w, http.StatusOK, fields)
		return
	}
	result, err := s.data.SaveAll(ctx, Kind.Folder, files)
	plugin.WriteResult(w, withFields(result, fields), err, "Couldn't save the compare groups.")
}

// groupNewPhoto puts a newly saved photo in a compare group with the photos
// it looks nearly the same as, when there are any, as changes waiting for
// Commit, and returns the group ("group", "photos") with the files saved
// ("changes"), or nil.
func (s *server) groupNewPhoto(ctx context.Context, photo json.RawMessage) (any, error) {
	photos, marks, err := s.read(ctx)
	if err != nil {
		return nil, err
	}
	saved, ok := newNearPhoto(photo, marks)
	if !ok {
		return nil, nil
	}
	files, found := groupOne(saved, nearPhotos(photos, marks, saved.id), marks)
	if found == nil {
		return nil, nil
	}
	result, err := s.data.SaveAll(ctx, Kind.Folder, files)
	if err != nil {
		return nil, err
	}
	return withFields(result, map[string]any{"group": found.Group, "photos": found.Photos}), nil
}

// read is every photo file and the kind's files by photo ID, as the next
// Commit will have them.
func (s *server) read(ctx context.Context) ([]json.RawMessage, map[int]Mark, error) {
	photos, err := s.data.Photos(ctx)
	if err != nil {
		return nil, nil, err
	}
	files, err := s.data.List(ctx, Kind.Folder)
	if err != nil {
		return nil, nil, err
	}
	return photos, readMarks(files), nil
}

// withFields is a save's answer with fields added to it, or the answer as it
// was when it isn't a JSON object.
func withFields(result any, fields map[string]any) any {
	b, err := json.Marshal(result)
	var out map[string]any
	if err != nil || json.Unmarshal(b, &out) != nil || out == nil {
		return result
	}
	for k, v := range fields {
		out[k] = v
	}
	return out
}
