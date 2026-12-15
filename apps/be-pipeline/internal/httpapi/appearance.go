package httpapi

import (
	"context"
	"net/http"
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/appearance"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/github"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
)

// logoTimeout bounds putting an uploaded logo in R2, after it's received.
const logoTimeout = 60 * time.Second

// lookSaveFailed is the answer when the portfolio's look couldn't be saved for a reason GitHub
// didn't give.
const lookSaveFailed = "Couldn't save the portfolio's look."

// handleSaveAppearance saves the body as the portfolio's look (appearance/site.json), as a change
// waiting for Commit, after checking the portfolio can draw it (appearance.Valid).
func handleSaveAppearance(store *settings.Store, gh *github.Client) http.HandlerFunc {
	return withBody("portfolio's look", appearance.MaxBody, func(w http.ResponseWriter, r *http.Request, body appearance.Appearance) {
		id := r.PathValue("id")
		look, problem := appearance.Valid(body, id)
		if problem != "" {
			writeError(w, http.StatusBadRequest, problem)
			return
		}
		withGitHub(store, publishTimeout, lookSaveFailed, func(ctx context.Context, _ *http.Request, cfg settings.GitHub) (any, error) {
			return gh.SaveEntry(ctx, cfg, github.Appearance, id, look, nil)
		})(w, r)
	})
}

// handleDeleteAppearance removes the portfolio's look, as a change waiting for Commit, so the
// portfolio goes back to its own theme.
func handleDeleteAppearance(store *settings.Store, gh *github.Client) http.HandlerFunc {
	return withGitHub(store, publishTimeout, "Couldn't remove the portfolio's look.", func(ctx context.Context, r *http.Request, cfg settings.GitHub) (any, error) {
		return gh.DeleteEntry(ctx, cfg, github.Appearance, r.PathValue("id"), nil)
	})
}

// handleUploadLogo puts the logo in the "image" field of a multipart form in R2 right away, as it
// is, so a PNG keeps its see-through parts, answering with its link and size for the look file to
// point at.
func handleUploadLogo(store *settings.Store) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		ctx, cancel := context.WithTimeout(r.Context(), logoTimeout)
		defer cancel()
		original, ok := pluginPictures{store: store}.UploadOriginal(ctx, w, r, github.Appearance.Folder)
		if !ok {
			return
		}
		writeJSON(w, http.StatusOK, appearance.Logo{URL: original.URL, Width: original.Width, Height: original.Height})
	}
}
