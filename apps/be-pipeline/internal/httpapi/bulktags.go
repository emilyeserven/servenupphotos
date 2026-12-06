package httpapi

import (
	"context"
	"net/http"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/github"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
)

// bulkTagAnswer is the body of an LLM answer's preview, such as Alt Text's:
// the picked photos and the LLM's answer pasted for them.
type bulkTagAnswer struct {
	Paths  []string `json:"paths"`
	Answer string   `json:"answer"`
}

// handleBulkTags decodes an LLM page's step's body (Bulk Places, Alt Text,
// …), a T named kind, runs the step and writes its result.
func handleBulkTags[T any](store *settings.Store, kind, failure string, run func(context.Context, settings.GitHub, T) (any, error)) http.HandlerFunc {
	return withGitHubBodyUpTo(store, reapplyTimeout, kind, maxPhotoDataBytes, failure,
		func(ctx context.Context, _ *http.Request, cfg settings.GitHub, req T) (any, error) {
			return run(ctx, cfg, req)
		})
}

// handlePickBulkPlacePhotos picks up to the asked number of related photos
// without places for Bulk Places, leaving out the photos already shown.
func handlePickBulkPlacePhotos(store *settings.Store, gh *github.Client) http.HandlerFunc {
	return handleBulkTags(store, "photo pick", "Couldn't pick the photos.",
		func(ctx context.Context, cfg settings.GitHub, req github.BulkPlacePickOptions) (any, error) {
			return gh.PickBulkPlacePhotos(ctx, cfg, req)
		})
}

// photoNames is the body of a photos-by-name lookup: the photo names an LLM's
// answer gives.
type photoNames struct {
	Names []string `json:"names"`
}

// handleFindPhotosByName finds the photos an LLM's answer names among every
// photo, so Bulk Places can apply an answer to photos it didn't pick.
func handleFindPhotosByName(store *settings.Store, gh *github.Client) http.HandlerFunc {
	return handleBulkTags(store, "photo names", "Couldn't find the photos.",
		func(ctx context.Context, cfg settings.GitHub, req photoNames) (any, error) {
			return gh.FindPhotosByName(ctx, cfg, req.Names)
		})
}

// handleApplyBulkPlaces makes the reviewed new places and gives each photo
// its places, as changes waiting for Commit.
func handleApplyBulkPlaces(store *settings.Store, gh *github.Client) http.HandlerFunc {
	return handleBulkTags(store, "bulk places", "Couldn't save the places.",
		func(ctx context.Context, cfg settings.GitHub, req github.BulkPlaces) (any, error) {
			return gh.ApplyBulkPlaces(ctx, cfg, req)
		})
}

// handlePickAltTextPhotos picks up to the asked number of photos without alt
// text for the Alt Text page, leaving out the photos already shown.
func handlePickAltTextPhotos(store *settings.Store, gh *github.Client) http.HandlerFunc {
	return handleBulkTags(store, "photo pick", "Couldn't pick the photos.",
		func(ctx context.Context, cfg settings.GitHub, req github.BulkTagPickOptions) (any, error) {
			return gh.PickAltTextPhotos(ctx, cfg, req.Skip, req.Count)
		})
}

// handlePreviewAltText reads the LLM's pasted answer for the picked photos
// and says the alt text each would get, without saving anything.
func handlePreviewAltText(store *settings.Store, gh *github.Client) http.HandlerFunc {
	return handleBulkTags(store, "alt text answer", "Couldn't read the answer.",
		func(ctx context.Context, cfg settings.GitHub, req bulkTagAnswer) (any, error) {
			return gh.PreviewAltText(ctx, cfg, req.Paths, req.Answer)
		})
}

// handleApplyAltText writes the reviewed alt text into each photo's file, as
// changes waiting for Commit.
func handleApplyAltText(store *settings.Store, gh *github.Client) http.HandlerFunc {
	return handleBulkTags(store, "alt text", "Couldn't save the alt text.",
		func(ctx context.Context, cfg settings.GitHub, req github.AltTexts) (any, error) {
			return gh.ApplyAltText(ctx, cfg, req)
		})
}
