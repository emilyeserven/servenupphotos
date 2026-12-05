package gearphotos

import (
	"context"
	"fmt"
	"net/http"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// maxBody is the largest gear file or crop request the routes read.
const maxBody = 64 << 10

// cropSize is a gear picture's crop, the version shown: 200px tall, for the
// Gear & settings info pane, and 4:3.
var cropSize = plugin.CropSize{Width: 267, Height: 200, Quality: 90}

// server answers the plugin's routes.
type server struct {
	data     plugin.Data
	pictures plugin.Pictures
}

// addRoutes adds every route of the plugin to r.
func (s *server) addRoutes(r *plugin.Router) {
	r.HandleFunc("POST /gear-photos/image", s.handleUpload)
	r.HandleFunc("POST /gear-photos/crop", s.handleCrop)
	r.HandleFunc("PUT /gear-photos/{id}", s.handleSave)
	r.HandleFunc("DELETE /gear-photos/{id}", s.handleDelete)
}

// handleUpload puts the picture in the "image" field of a multipart form in
// R2 right away, unchanged, answering with its key, link, size and the box
// around the camera or lens in it, for a crop to be cut from.
func (s *server) handleUpload(w http.ResponseWriter, r *http.Request) {
	ctx, cancel := context.WithTimeout(r.Context(), uploadTimeout)
	defer cancel()
	original, ok := s.pictures.UploadOriginal(ctx, w, r, ID)
	if !ok {
		return
	}
	plugin.WriteJSON(w, http.StatusOK, original)
}

// cropRequest is the body of POST /gear-photos/crop: the original picture's
// link and the part of it to keep.
type cropRequest struct {
	Original string      `json:"original"`
	Crop     plugin.Crop `json:"crop"`
}

// handleCrop cuts the body's crop out of its original picture and puts it
// in R2 right away, answering with the crop's key and link for the gear file
// to point at.
func (s *server) handleCrop(w http.ResponseWriter, r *http.Request) {
	var body cropRequest
	if !plugin.ReadJSON(w, r, &body, maxBody) {
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), uploadTimeout)
	defer cancel()
	cropped, ok := s.pictures.Crop(ctx, w, body.Original, ID, body.Crop, cropSize)
	if !ok {
		return
	}
	plugin.WriteJSON(w, http.StatusOK, cropped)
}

// handleSave saves the body as the path's gear file, new or replacing the
// one there, as a change waiting for Commit. It's refused when another file
// is for the same camera or lens.
func (s *server) handleSave(w http.ResponseWriter, r *http.Request) {
	var body Gear
	if !plugin.ReadJSON(w, r, &body, maxBody) {
		return
	}
	body.ID = r.PathValue("id")
	g, problem := valid(body)
	if problem != "" {
		plugin.WriteError(w, http.StatusBadRequest, problem)
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), saveTimeout)
	defer cancel()
	saved, err := s.data.List(ctx, Kind.Folder)
	if err != nil {
		plugin.WriteResult(w, nil, err, "Couldn't save the gear picture.")
		return
	}
	if other := clash(g, saved); other != nil {
		plugin.WriteError(w, http.StatusConflict, fmt.Sprintf("%q already has a picture saved (%s).", other.Name, other.ID))
		return
	}
	result, err := s.data.Save(ctx, Kind.Folder, g.ID, g)
	plugin.WriteResult(w, result, err, "Couldn't save the gear picture.")
}

// handleDelete removes the path's gear file as a change waiting for Commit,
// so that camera or lens goes back to its drawing. The picture itself stays
// in R2.
func (s *server) handleDelete(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	if !validID(id) {
		plugin.WriteError(w, http.StatusBadRequest, "There's no gear picture with that ID.")
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), saveTimeout)
	defer cancel()
	result, err := s.data.Delete(ctx, Kind.Folder, id)
	plugin.WriteResult(w, result, err, "Couldn't remove the gear picture.")
}
