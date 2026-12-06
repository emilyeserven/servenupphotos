package httpapi

import (
	"context"
	"net/http"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/github"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
)

// handleApplyAlbumSuggestions makes the reviewed new albums and puts each
// photo in its albums, as changes waiting for Commit.
func handleApplyAlbumSuggestions(store *settings.Store, gh *github.Client) http.HandlerFunc {
	return handleBulkTags(store, "album suggestions", "Couldn't save the albums.",
		func(ctx context.Context, cfg settings.GitHub, req github.AlbumSuggestions) (any, error) {
			return gh.ApplyAlbumSuggestions(ctx, cfg, req)
		})
}
