package genres

import (
	"context"
	"net/http"
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// toolTimeout is how long one of the plugin's steps may take: Genre
// Suggestions reads every photo file, and a save may write many genre files.
const toolTimeout = time.Minute

// maxBody is the largest body a step reads, such as a pasted LLM answer for
// 50 photos or every genre in its new order.
const maxBody = 256 << 10

// server answers the plugin's routes.
type server struct {
	data   plugin.Data
	groups plugin.PhotoGroups
}

// addRoutes adds every route of the plugin to r: Genre Suggestions' pick,
// preview and save, and Reorganize Genres' save, answered with the host's
// data and photo groups. Genre Suggestions is an LLM feature (HandleLLM),
// refused while the LLM features are off in Settings.
func addRoutes(r *plugin.Router, data plugin.Data, groups plugin.PhotoGroups) {
	s := &server{data: data, groups: groups}
	r.HandleLLM("POST /genres/suggestions/pick", s.handlePick)
	r.HandleLLM("POST /genres/suggestions/preview", s.handlePreview)
	r.HandleLLM("POST /genres/suggestions", s.handleApply)
	r.HandleFunc("PUT /genres/tree", s.handleSetTree)
}

// step runs one of the plugin's steps, with toolTimeout (plugin.Step).
func step[T any](w http.ResponseWriter, r *http.Request, failure string, run func(ctx context.Context, req T) (any, error)) {
	plugin.Step(w, r, maxBody, toolTimeout, failure, run)
}

// handlePick picks photos for Genre Suggestions: ones without genres, or
// with reassign ones with genres (in a genre or under it, when one's named).
func (s *server) handlePick(w http.ResponseWriter, r *http.Request) {
	step(w, r, "Couldn't pick the photos.", func(ctx context.Context, opts PickOptions) (any, error) {
		return s.pick(ctx, opts)
	})
}

// previewBody is the body of a Genre Suggestions preview: the picked photos
// and the LLM's answer pasted for them.
type previewBody struct {
	Paths  []string `json:"paths"`
	Answer string   `json:"answer"`
	// Reassign is whether the answer's genres replace the photos' genres.
	Reassign bool `json:"reassign"`
}

// handlePreview reads the LLM's pasted answer for the picked photos and says
// which genres each would get, without saving anything.
func (s *server) handlePreview(w http.ResponseWriter, r *http.Request) {
	step(w, r, "Couldn't read the answer.", func(ctx context.Context, req previewBody) (any, error) {
		return s.preview(ctx, req.Paths, req.Answer, req.Reassign)
	})
}

// handleApply makes the reviewed new genres and adds the genres to each
// photo, or with reassign makes them its genres, as changes waiting for
// Commit.
func (s *server) handleApply(w http.ResponseWriter, r *http.Request) {
	step(w, r, "Couldn't save the genres.", func(ctx context.Context, req Suggestions) (any, error) {
		return s.apply(ctx, req)
	})
}

// treeBody is the body of a Reorganize Genres save: every genre in its new
// order.
type treeBody struct {
	Genres []TreeEntry `json:"genres"`
}

// handleSetTree saves every genre's order, name and parent from Reorganize
// Genres, as changes waiting for Commit.
func (s *server) handleSetTree(w http.ResponseWriter, r *http.Request) {
	step(w, r, "Couldn't save the genres.", func(ctx context.Context, req treeBody) (any, error) {
		return s.setTree(ctx, req.Genres)
	})
}
