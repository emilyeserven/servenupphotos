package httpapi

import (
	"context"
	"net/http"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/github"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
)

// gridViewSwitch is the body of PUT /grid-views/{id}: whether the portfolio
// Grid offers the view.
type gridViewSwitch struct {
	Enabled bool `json:"enabled"`
}

// handleGridViews answers whether each of the portfolio Grid's views is
// offered, as the next Commit will have it.
func handleGridViews(store *settings.Store, gh *github.Client) http.HandlerFunc {
	return withGitHub(store, publishTimeout, "Couldn't read the Grid view switches.", func(ctx context.Context, _ *http.Request, cfg settings.GitHub) (any, error) {
		return gh.GridViews(ctx, cfg)
	})
}

// handleSaveGridView saves whether the path's Grid view is offered as a
// change waiting for Commit.
func handleSaveGridView(store *settings.Store, gh *github.Client) http.HandlerFunc {
	return withGitHubBodyUpTo(store, publishTimeout, "Grid view switch", 1<<10, "Couldn't save the Grid view switch.",
		func(ctx context.Context, r *http.Request, cfg settings.GitHub, body gridViewSwitch) (any, error) {
			return gh.SaveGridView(ctx, cfg, r.PathValue("id"), body.Enabled)
		})
}
