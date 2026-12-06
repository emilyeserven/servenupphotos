package httpapi

import (
	"context"
	"net/http"
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/github"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
)

// reapplyTimeout bounds applying the field rules (or the location names)
// again, which only reads the photo files as the next Commit
// will have them.
const reapplyTimeout = time.Minute

// handlePreviewReapplyOverrides lists what applying the switched-on plugins'
// field rules (such as Camera Overrides' and Custom Lenses') again would
// change in each photo JSON file, as the Update Data page
// previews it.
func handlePreviewReapplyOverrides(store *settings.Store, gh *github.Client) http.HandlerFunc {
	return withGitHub(store, reapplyTimeout, "Couldn't read the photo files.", func(ctx context.Context, _ *http.Request, cfg settings.GitHub) (any, error) {
		return gh.PreviewReapplyOverrides(ctx, cfg, pluginOn(store))
	})
}

// handleReapplyOverrides applies the field rules again to
// every photo JSON file, as changes waiting for Commit.
func handleReapplyOverrides(store *settings.Store, gh *github.Client) http.HandlerFunc {
	return withGitHub(store, reapplyTimeout, "Couldn't apply the overrides.", func(ctx context.Context, _ *http.Request, cfg settings.GitHub) (any, error) {
		return gh.ReapplyOverrides(ctx, cfg, pluginOn(store))
	})
}

// handlePreviewLocationNames lists the countries and cities in each photo
// and place file that are another name of one, as the Update Data page
// previews it.
func handlePreviewLocationNames(store *settings.Store, gh *github.Client) http.HandlerFunc {
	return withGitHub(store, reapplyTimeout, "Couldn't read the photo and place files.", func(ctx context.Context, _ *http.Request, cfg settings.GitHub) (any, error) {
		return gh.PreviewLocationNames(ctx, cfg)
	})
}

// handleApplyLocationNames writes each of those countries and cities as the
// name that wins over it, as changes waiting for Commit.
func handleApplyLocationNames(store *settings.Store, gh *github.Client) http.HandlerFunc {
	return withGitHub(store, reapplyTimeout, "Couldn't apply the location names.", func(ctx context.Context, _ *http.Request, cfg settings.GitHub) (any, error) {
		return gh.ApplyLocationNames(ctx, cfg)
	})
}
