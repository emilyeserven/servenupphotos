package facepixelation

import (
	"image"
	"log/slog"
	"net/http"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// keyMessage is the answer to a request that doesn't say which photo in R2
// it's for.
const keyMessage = "Say which photo in R2 this is for: its key is missing."

// facesResponse is the areas on one photo in R2.
type facesResponse struct {
	Key string `json:"key"`
	// Faces are never null, so the page can list them as they are.
	Faces plugin.Faces `json:"faces"`
}

// server answers the plugin's routes with the host's photo services and a
// face finder (DetectFaces in production).
type server struct {
	photos plugin.Photos
	detect func(img image.Image) (plugin.Faces, error)
}

// routes adds the plugin's routes to r.
func routes(r *plugin.Router, s plugin.Services) {
	(&server{photos: s.Photos, detect: DetectFaces}).addRoutes(r)
}

// addRoutes adds reading a photo's saved areas and finding faces on it.
func (s *server) addRoutes(r *plugin.Router) {
	r.HandleFunc("GET /face-pixelation/saved", s.handleSaved)
	r.HandleFunc("POST /face-pixelation/detect", s.handleDetect)
}

// handleSaved answers the areas pixelated on every version of the photo at
// the "key" query parameter, as saved with them in R2, for a photo
// pixelated before its JSON kept them.
func (s *server) handleSaved(w http.ResponseWriter, r *http.Request) {
	key := r.URL.Query().Get("key")
	if key == "" {
		plugin.WriteError(w, http.StatusBadRequest, keyMessage)
		return
	}
	faces, err := s.photos.SavedFaces(r.Context(), key)
	plugin.WriteResult(w, facesResponse{Key: key, Faces: nonNil(faces)}, err, "Couldn't read the pixelated faces.")
}

// handleDetect downloads the original at the body's "key" from R2 and
// answers the faces found on it, as boxes to pixelate. Nothing is changed:
// the page shows them to check and adjust before remaking the versions.
func (s *server) handleDetect(w http.ResponseWriter, r *http.Request) {
	var req struct {
		Key string `json:"key"`
	}
	if !plugin.ReadJSON(w, r, &req, 1<<12) {
		return
	}
	if req.Key == "" {
		plugin.WriteError(w, http.StatusBadRequest, keyMessage)
		return
	}
	img, err := s.photos.Original(r.Context(), req.Key)
	if err != nil {
		plugin.WriteResult(w, nil, err, "Couldn't read the original from R2.")
		return
	}
	faces, err := s.detect(img)
	if err != nil {
		slog.Error("detect faces failed", "err", err)
		plugin.WriteError(w, http.StatusInternalServerError, "Couldn't look for faces.")
		return
	}
	plugin.WriteJSON(w, http.StatusOK, facesResponse{Key: req.Key, Faces: nonNil(faces)})
}

// nonNil is faces, or an empty list instead of nil.
func nonNil(faces plugin.Faces) plugin.Faces {
	if faces == nil {
		return plugin.Faces{}
	}
	return faces
}
