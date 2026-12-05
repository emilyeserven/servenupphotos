package httpapi

import (
	"context"
	"net/http"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/github"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
)

// handleSocialCalendar lists every photo JSON file, for the photo pickers and
// the Instagram plugin's calendar. It only reads from GitHub.
func handleSocialCalendar(store *settings.Store, gh *github.Client) http.HandlerFunc {
	return withGitHub(store, baseURLTimeout, "Couldn't read the photo files.", func(ctx context.Context, _ *http.Request, cfg settings.GitHub) (any, error) {
		return gh.SocialCalendar(ctx, cfg)
	})
}

// handleAttention lists every photo JSON file cut down to the fields the
// Dashboard's Needs attention counts from. It only reads from GitHub.
func handleAttention(store *settings.Store, gh *github.Client) http.HandlerFunc {
	return withGitHub(store, baseURLTimeout, "Couldn't read the photo files.", func(ctx context.Context, _ *http.Request, cfg settings.GitHub) (any, error) {
		return gh.Attention(ctx, cfg)
	})
}
