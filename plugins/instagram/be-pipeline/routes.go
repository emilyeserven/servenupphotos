package instagram

import (
	"context"
	"net/http"
	"strconv"
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// saveTimeout is how long a save may wait on GitHub, as the host's saves do.
const saveTimeout = 30 * time.Second

// server answers the plugin's routes.
type server struct {
	data plugin.Data
}

// photosBody is the body of PUT /instagram/photos.
type photosBody struct {
	// Photos are the photos' files as they're to be saved; one that says nothing removes its file.
	Photos []Photo `json:"photos"`
}

// addRoutes adds every route of the plugin to r: `PUT /instagram/photos` saves the photos' days on
// the calendar and Grid Anchors in one step, and `PUT` and `DELETE /instagram/not-stored/{id}`
// save and remove a day's Not Stored post, all as changes waiting for Commit.
func (s *server) addRoutes(r *plugin.Router) {
	r.HandleFunc("PUT /instagram/photos", s.savePhotos)
	plugin.EntryRoutes[NotStoredPost]{
		Data:    s.data,
		Kind:    NotStoredKind,
		Path:    "/instagram/not-stored",
		What:    "Not Stored post",
		MaxBody: 4 << 10,
		Valid:   validNotStoredPost,
	}.Add(r)
}

// savePhotos saves each photo in the body as its file, removing the file of a photo that's no
// longer on the calendar nor the Grid Anchor, all in one step, so a swap of two days or a Grid
// Anchor moving from one photo to another is one change.
func (s *server) savePhotos(w http.ResponseWriter, r *http.Request) {
	var body photosBody
	if !plugin.ReadJSON(w, r, &body, 1<<20) {
		return
	}
	entries, problem := photoEntries(body.Photos)
	if problem != "" {
		plugin.WriteError(w, http.StatusBadRequest, problem)
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), saveTimeout)
	defer cancel()
	result, err := s.data.SaveAll(ctx, Kind.Folder, entries)
	plugin.WriteResult(w, result, err, "Couldn't save the Instagram calendar.")
}

// photoEntries is each photo's file by its ID, nil for one to remove, or why one can't be saved.
func photoEntries(photos []Photo) (map[string]any, string) {
	if len(photos) == 0 {
		return nil, "Send at least one photo to save."
	}
	entries := make(map[string]any, len(photos))
	for _, p := range photos {
		p, problem := validPhoto(p)
		if problem != "" {
			return nil, problem
		}
		id := strconv.Itoa(p.ID)
		if _, twice := entries[id]; twice {
			return nil, "Send each photo once."
		}
		entries[id] = p
		if p.empty() {
			entries[id] = nil
		}
	}
	return entries, ""
}
