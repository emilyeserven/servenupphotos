package tags

import (
	"context"
	"net/http"
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// toolTimeout is how long one of the tag tools' steps may take: each reads
// every photo file, and a save writes many tag files at once.
const toolTimeout = time.Minute

// maxBody is the largest body a tag tool's step reads, such as a pasted LLM
// answer for many photos.
const maxBody = 64 << 10

// maxLibraryBody is the largest Tag library answer or save, far more than
// one with a change to every tag and photo needs.
const maxLibraryBody = 4 << 20

// server answers the plugin's routes.
type server struct {
	data   plugin.Data
	groups plugin.PhotoGroups
}

// addRoutes adds every route of the plugin to r: Bulk tagging, Tag pruning,
// the Tag library, and the tag names, descriptions and favorites the Tags
// pages save.
func (s *server) addRoutes(r *plugin.Router) {
	r.HandleFunc("POST /tags/bulk/untagged", s.handleUntagged)
	r.HandleFunc("POST /tags/bulk/pick", s.handlePick)
	r.HandleFunc("POST /tags/bulk/preview", s.handlePreviewBulk)
	r.HandleFunc("POST /tags/bulk", s.handleApplyBulk)
	r.HandleFunc("POST /tags/prune/preview", s.handlePreviewPrune)
	r.HandleFunc("POST /tags/prune", s.handleApplyPrune)
	r.HandleFunc("POST /tags/library/export", s.handleExportLibrary)
	r.HandleFunc("POST /tags/library/preview", s.handlePreviewLibrary)
	r.HandleFunc("POST /tags/library", s.handleApplyLibrary)
	r.HandleFunc("PUT /tags/names", s.handleNormalizeNames)
	r.HandleFunc("PUT /tags/descriptions", s.handleSetDescriptions)
	r.HandleFunc("PUT /tags/favorites", s.handleSetFavorites)
}

// step reads a T from the request's body, up to limit bytes (none when
// limit is 0, for a step without a body), runs run with a context that ends
// after toolTimeout, and answers its result, or failure when it fails
// without a message for the page.
func step[T any](w http.ResponseWriter, r *http.Request, limit int64, failure string, run func(ctx context.Context, req T) (any, error)) {
	var req T
	if limit > 0 && !plugin.ReadJSON(w, r, &req, limit) {
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), toolTimeout)
	defer cancel()
	result, err := run(ctx, req)
	plugin.WriteResult(w, result, err, failure)
}
