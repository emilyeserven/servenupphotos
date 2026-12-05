package compare

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// maxBody is the largest change the save route reads: every group's file,
// as Autogroup may change many at once.
const maxBody = 2 << 20

// server answers the plugin's routes.
type server struct {
	data plugin.Data
}

// addRoutes adds every route of the plugin to r.
func (s *server) addRoutes(r *plugin.Router) {
	r.HandleFunc("PUT /compare/groups", s.handleSaveGroups)
	r.HandleFunc("POST /compare/near-duplicates", s.handleFindNearDuplicates)
}

// groupsBody is what the save route reads: the group files to save, each
// whole, and the IDs of the groups to remove.
type groupsBody struct {
	Groups  []Group  `json:"groups"`
	Removed []string `json:"removed"`
}

// changedFiles is the body's files to save by ID, with nil for each one to
// remove, or the message saying what's wrong with it.
func changedFiles(body groupsBody) (map[string]any, string) {
	files := map[string]any{}
	inGroup := map[int]string{}
	for _, g := range body.Groups {
		saved, problem := valid(g)
		if problem != "" {
			return nil, problem
		}
		if _, twice := files[saved.ID]; twice {
			return nil, "Send each group once."
		}
		for _, id := range saved.Photos {
			if other, ok := inGroup[id]; ok {
				return nil, fmt.Sprintf("Photo %d can't be in both %s and %s.", id, other, saved.Name)
			}
			inGroup[id] = saved.Name
		}
		files[saved.ID] = saved
	}
	for _, id := range body.Removed {
		if _, saved := files[id]; saved || !idPattern.MatchString(id) {
			return nil, "Name each group to remove once, by its ID, and don't also save it."
		}
		files[id] = nil
	}
	return files, ""
}

// handleSaveGroups saves each group file in the body, replacing it, and
// removes the ones it names, all as one change waiting for Commit, such as
// a photo moving from one group to another.
func (s *server) handleSaveGroups(w http.ResponseWriter, r *http.Request) {
	var body groupsBody
	if !plugin.ReadJSON(w, r, &body, maxBody) {
		return
	}
	if len(body.Groups) == 0 && len(body.Removed) == 0 {
		plugin.WriteError(w, http.StatusBadRequest, "Send at least one group to save or remove.")
		return
	}
	files, problem := changedFiles(body)
	if problem != "" {
		plugin.WriteError(w, http.StatusBadRequest, problem)
		return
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
	photos, groups, err := s.read(ctx)
	if err != nil {
		plugin.WriteResult(w, nil, err, "Couldn't read the photos and their compare groups.")
		return
	}
	near := groups.nearPhotos(photos, 0)
	found := groups.groupAll(near)
	fields := map[string]any{"photos": len(near), "groups": found}
	if len(found) == 0 {
		fields["saved"] = 0
		plugin.WriteJSON(w, http.StatusOK, fields)
		return
	}
	result, err := s.data.SaveAll(ctx, Kind.Folder, groups.files())
	plugin.WriteResult(w, withFields(result, fields), err, "Couldn't save the compare groups.")
}

// groupNewPhoto puts a newly saved photo in a compare group with the photos
// it looks nearly the same as, when there are any, as changes waiting for
// Commit, and returns the group ("id", "group", "photos") with the files
// saved ("changes"), or nil.
func (s *server) groupNewPhoto(ctx context.Context, photo json.RawMessage) (any, error) {
	photos, groups, err := s.read(ctx)
	if err != nil {
		return nil, err
	}
	saved, ok := groups.newNearPhoto(photo)
	if !ok {
		return nil, nil
	}
	found := groups.groupOne(saved, groups.nearPhotos(photos, saved.id))
	if found == nil {
		return nil, nil
	}
	result, err := s.data.SaveAll(ctx, Kind.Folder, groups.files())
	if err != nil {
		return nil, err
	}
	return withFields(result, map[string]any{"id": found.ID, "group": found.Group, "photos": found.Photos}), nil
}

// read is every photo file and the compare groups, as the next Commit will
// have them.
func (s *server) read(ctx context.Context) ([]json.RawMessage, *groupSet, error) {
	photos, err := s.data.Photos(ctx)
	if err != nil {
		return nil, nil, err
	}
	files, err := s.data.List(ctx, Kind.Folder)
	if err != nil {
		return nil, nil, err
	}
	return photos, newGroupSet(readGroups(files)), nil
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
