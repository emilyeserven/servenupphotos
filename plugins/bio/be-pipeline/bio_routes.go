package bio

import (
	"context"
	"net/http"
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// maxBody is the largest bio the save route reads, as the host's photo data
// saves do.
const maxBody = 64 << 10

// saveTimeout is how long a save may wait on GitHub, as the host's saves
// do.
const saveTimeout = 30 * time.Second

// uploadTimeout bounds making a self-portrait's two versions and putting
// them in R2, after it's received.
const uploadTimeout = 60 * time.Second

// portraitSizes are a self-portrait's two versions: the one the bio shows,
// and a small one for lists and the pipeline's tiles.
var portraitSizes = []plugin.PictureSize{{MaxEdge: 1800, Quality: 90}, {Suffix: "-small", MaxEdge: 500, Quality: 90}}

// server answers the plugin's routes.
type server struct {
	data     plugin.Data
	pictures plugin.Pictures
}

// addRoutes adds every route of the plugin to r.
func (s *server) addRoutes(r *plugin.Router) {
	r.HandleFunc("POST /bio/portrait", s.handleUploadPortrait)
	r.HandleFunc("PUT /bio/{id}", s.handleSave)
}

// handleSave saves the body as the bio file, as a change waiting for Commit.
func (s *server) handleSave(w http.ResponseWriter, r *http.Request) {
	var body Bio
	if !plugin.ReadJSON(w, r, &body, maxBody) {
		return
	}
	body.ID = r.PathValue("id")
	b, problem := valid(body)
	if problem != "" {
		plugin.WriteError(w, http.StatusBadRequest, problem)
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), saveTimeout)
	defer cancel()
	result, err := s.data.Save(ctx, Kind.Folder, b.ID, b)
	plugin.WriteResult(w, result, err, "Couldn't save the bio.")
}

// uploaded is where an uploaded self-portrait's two versions went in R2, and
// the large one's size, for the bio file to point at.
type uploaded struct {
	Image  string `json:"image"`
	Small  string `json:"small"`
	Width  int    `json:"width"`
	Height int    `json:"height"`
}

// handleUploadPortrait puts the self-portrait in the "image" field of a
// multipart form in R2 right away, as its two WEBP versions, answering with
// their links and size.
func (s *server) handleUploadPortrait(w http.ResponseWriter, r *http.Request) {
	ctx, cancel := context.WithTimeout(r.Context(), uploadTimeout)
	defer cancel()
	pic, ok := s.pictures.Upload(ctx, w, r, Kind.Folder, portraitSizes)
	if !ok {
		return
	}
	plugin.WriteJSON(w, http.StatusOK, uploaded{Image: pic.Links[0], Small: pic.Links[1], Width: pic.Width, Height: pic.Height})
}
