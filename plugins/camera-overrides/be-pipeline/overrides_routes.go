package cameraoverrides

import (
	"context"
	"net/http"
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// maxBody is the largest override the save routes read, as the host's photo data saves do.
const maxBody = 256 << 10

// saveTimeout is how long a save or removal may wait on GitHub, as the host's saves do.
const saveTimeout = 30 * time.Second

// server answers the plugin's routes.
type server struct {
	data plugin.Data
}

// addRoutes adds every route of the plugin to r: saving and removing a camera override
// (/camera-overrides/cameras/{id}) and a lens override (/camera-overrides/lenses/{id}).
func (s *server) addRoutes(r *plugin.Router) {
	r.HandleFunc("PUT /camera-overrides/cameras/{id}", s.handleSave(CameraKind, "camera"))
	r.HandleFunc("DELETE /camera-overrides/cameras/{id}", s.handleDelete(CameraKind))
	r.HandleFunc("PUT /camera-overrides/lenses/{id}", s.handleSave(LensKind, "lens"))
	r.HandleFunc("DELETE /camera-overrides/lenses/{id}", s.handleDelete(LensKind))
}

// handleSave saves the body as the path's override of kind, for a camera (or lens, by field),
// new or replacing the one there, as a change waiting for Commit. It's refused with a 409 when
// another override is for the same camera or lens (the kind's Clash).
func (s *server) handleSave(kind plugin.DataKind, field string) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var body Override
		if !plugin.ReadJSON(w, r, &body, maxBody) {
			return
		}
		body.ID = r.PathValue("id")
		override, problem := valid(body, field)
		if problem != "" {
			plugin.WriteError(w, http.StatusBadRequest, problem)
			return
		}
		ctx, cancel := context.WithTimeout(r.Context(), saveTimeout)
		defer cancel()
		result, err := s.data.Save(ctx, kind.Folder, override.ID, override)
		plugin.WriteResult(w, result, err, "Couldn't save the "+kind.Name+".")
	}
}

// handleDelete removes the path's override of kind as a change waiting for Commit. Photos keep
// what it wrote until the overrides are applied again (Update Data), which puts their EXIF
// values back.
func (s *server) handleDelete(kind plugin.DataKind) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		ctx, cancel := context.WithTimeout(r.Context(), saveTimeout)
		defer cancel()
		result, err := s.data.Delete(ctx, kind.Folder, r.PathValue("id"))
		plugin.WriteResult(w, result, err, "Couldn't remove the "+kind.Name+".")
	}
}
