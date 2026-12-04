package httpapi

import (
	"context"
	"encoding/json"
	"net/http"
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/github"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/storage"
)

// findPhotosTimeout bounds the search for the photos' images in R2.
const findPhotosTimeout = 15 * time.Second

// findPhotosFunc looks up uploaded photos in R2; storage.FindPhotos in production.
type findPhotosFunc func(ctx context.Context, cfg settings.R2, refs []storage.PhotoRef) (map[storage.PhotoRef]storage.Uploaded, string)

// inFlightImages is each in-flight photo's image in R2, by JSON file path.
type inFlightImages struct {
	// Checked is false when R2 couldn't be searched, and Message says why.
	Checked bool   `json:"checked"`
	Message string `json:"message,omitempty"`
	// Offline is true when R2 couldn't be searched and ByPath has the images
	// found the last time it could, from the offline copy.
	Offline bool                        `json:"offline,omitempty"`
	ByPath  map[string]storage.Uploaded `json:"byPath"`
}

// inFlightResponse is the answer to GET /inflight: the photo data in flight
// and each photo's image in R2.
type inFlightResponse struct {
	github.InFlightResult
	Images inFlightImages `json:"images"`
}

// MarshalJSON writes the photo data in flight, with each plugin's files beside
// the host's (github.InFlightResult's own MarshalJSON), and the images after
// it. Without it, the embedded MarshalJSON would leave the images out.
func (r inFlightResponse) MarshalJSON() ([]byte, error) {
	b, err := json.Marshal(r.InFlightResult)
	if err != nil {
		return nil, err
	}
	images, err := json.Marshal(r.Images)
	if err != nil {
		return nil, err
	}
	return append(append(append(b[:len(b)-1], `,"images":`...), images...), '}'), nil
}

// handlePhotosInFlight lists the photo JSON in flight, in the open "Add photo
// data" pull request on the GitHub repository from Settings and the changes
// waiting for Commit, with each photo's image in R2, without changing
// anything. With ?refresh=1 it asks GitHub where the pull request stands
// even if it did a moment ago.
func handlePhotosInFlight(store *settings.Store, gh *github.Client, findPhotos findPhotosFunc) http.HandlerFunc {
	return withGitHub(store, publishTimeout, "Couldn't read the photos in flight.", func(ctx context.Context, r *http.Request, cfg settings.GitHub) (any, error) {
		if err := refreshIfAsked(ctx, r, gh, cfg); err != nil {
			return nil, err
		}
		result, err := gh.InFlight(ctx, cfg)
		if err != nil {
			return nil, err
		}
		images, err := findImages(r.Context(), store, findPhotos, result.Files)
		if err != nil {
			return nil, settingsFailed(err)
		}
		return inFlightResponse{InFlightResult: result, Images: images}, nil
	})
}

// findImages looks up each file's photo in the R2 bucket from Settings.
func findImages(ctx context.Context, store *settings.Store, findPhotos findPhotosFunc, files []github.InFlightFile) (inFlightImages, error) {
	images := inFlightImages{ByPath: map[string]storage.Uploaded{}}
	if len(files) == 0 {
		images.Checked = true
		return images, nil
	}
	cfg, err := store.R2()
	if err != nil {
		return images, err
	}
	refs := make([]storage.PhotoRef, len(files))
	for i, f := range files {
		refs[i] = storage.PhotoRef{Name: f.PhotoName, URL: f.ImageURL, Key: f.ImageKey}
	}

	ctx, cancel := context.WithTimeout(ctx, findPhotosTimeout)
	defer cancel()
	found, problem := findPhotos(ctx, cfg, refs)
	images.Message = problem
	images.Checked = problem == ""
	images.Offline = problem != "" && len(found) > 0
	for i, f := range files {
		if u, ok := found[refs[i]]; ok {
			images.ByPath[f.Path] = u
		}
	}
	return images, nil
}

// refreshIfAsked asks GitHub again where the repository stands when the
// request asks for ?refresh=1, as Photos in Flight's Refresh does; otherwise
// the backend answers from what it read when it started.
func refreshIfAsked(ctx context.Context, r *http.Request, gh *github.Client, cfg settings.GitHub) error {
	if r.URL.Query().Get("refresh") == "" {
		return nil
	}
	return gh.Refresh(ctx, cfg)
}
