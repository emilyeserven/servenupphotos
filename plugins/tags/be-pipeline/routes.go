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
// pages save. The first three are LLM features (HandleLLM), refused while
// the LLM features are off in Settings.
func (s *server) addRoutes(r *plugin.Router) {
	r.HandleLLM("POST /tags/bulk/untagged", s.handleUntagged)
	r.HandleLLM("POST /tags/bulk/pick", s.handlePick)
	r.HandleLLM("POST /tags/bulk/preview", s.handlePreviewBulk)
	r.HandleLLM("POST /tags/bulk", s.handleApplyBulk)
	r.HandleLLM("POST /tags/prune/preview", s.handlePreviewPrune)
	r.HandleLLM("POST /tags/prune", s.handleApplyPrune)
	r.HandleLLM("POST /tags/library/export", s.handleExportLibrary)
	r.HandleLLM("POST /tags/library/preview", s.handlePreviewLibrary)
	r.HandleLLM("POST /tags/library", s.handleApplyLibrary)
	r.HandleFunc("PUT /tags/names", s.handleNormalizeNames)
	r.HandleFunc("PUT /tags/descriptions", s.handleSetDescriptions)
	r.HandleFunc("PUT /tags/favorites", s.handleSetFavorites)
}

// step runs one of the tag tools' steps, with toolTimeout (plugin.Step).
func step[T any](w http.ResponseWriter, r *http.Request, limit int64, failure string, run func(ctx context.Context, req T) (any, error)) {
	plugin.Step(w, r, limit, toolTimeout, failure, run)
}
