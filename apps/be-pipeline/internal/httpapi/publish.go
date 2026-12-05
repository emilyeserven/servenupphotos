package httpapi

import (
	"context"
	"encoding/json"
	"log/slog"
	"net/http"
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/colors"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/github"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// maxPhotoDataBytes caps the size of a photo data body.
const maxPhotoDataBytes = 64 << 10

// publishTimeout bounds a publish, which makes several GitHub calls in a row.
const publishTimeout = 30 * time.Second

// publishColorsTimeout bounds reading a photo's colors before a publish,
// which downloads its original from R2 unless its upload just read them.
const publishColorsTimeout = 20 * time.Second

// handlePublishPhoto saves a photo's sanitized EXIF as JSON in a pull request
// on the GitHub repository from Settings, with its colors read from its
// original in R2 by readColors and its perceptual hash from its Small version
// by readHash when they're there. Then each switched-on plugin's PhotoSaved
// runs (saved), such as the Compare plugin putting it in a compare group with
// the photos it looks nearly the same as.
func handlePublishPhoto(store *settings.Store, gh *github.Client, readColors github.ColorReader, readHash github.HashReader, saved photoSavedFunc) http.HandlerFunc {
	// The colors and the hash have their own timeouts, so the publish's
	// starts once they're read, and the plugins' once it's done.
	return withGitHubBody(store, relayTimeouts["/photos/github"], "photo data", "Couldn't save the photo data.",
		func(ctx context.Context, _ *http.Request, cfg settings.GitHub, photo github.Photo) (any, error) {
			photo.Colors = photoColors(ctx, readColors, photo.Sanitized.Images.Key)
			photo.PerceptualHash = photoHash(ctx, readHash, photo.Sanitized.Images.Small)
			publishCtx, cancel := context.WithTimeout(ctx, publishTimeout)
			defer cancel()
			result, err := gh.Publish(publishCtx, cfg, photo)
			if err != nil {
				return result, err
			}
			pluginCtx, cancelPlugins := context.WithTimeout(ctx, publishTimeout)
			defer cancelPlugins()
			result.Plugins = saved(pluginCtx, result.Data)
			return result, nil
		})
}

// photoSavedFunc runs every switched-on plugin's PhotoSaved for a new photo's
// file as saved, and returns what each answered, by plugin ID, or nil when
// none answered anything.
type photoSavedFunc func(ctx context.Context, photo json.RawMessage) map[string]any

// photoSavedHook is one plugin's PhotoSaved, with the services it's run with.
type photoSavedHook struct {
	id  string
	run func(context.Context, plugin.Services, json.RawMessage) (any, error)
	s   plugin.Services
}

// answer runs the hook for photo when its plugin is on, and returns what it
// answered, or nil when it's off, answered nothing or failed. A failure is
// logged, since the photo is saved already.
func (h photoSavedHook) answer(ctx context.Context, photo json.RawMessage) any {
	if !h.s.Enabled() {
		return nil
	}
	answer, err := h.run(ctx, h.s, photo)
	if err != nil {
		slog.Warn("a plugin couldn't finish saving the photo", "plugin", h.id, "err", err)
		return nil
	}
	return answer
}

// photoSavedHooks is the photoSavedFunc for d's plugins. A plugin that fails
// is logged and left out, since the photo is saved already.
func photoSavedHooks(d routeDeps) photoSavedFunc {
	var hooks []photoSavedHook
	for _, p := range d.plugins {
		if p.PhotoSaved != nil {
			hooks = append(hooks, photoSavedHook{id: p.ID, run: p.PhotoSaved, s: pluginServices(d, p)})
		}
	}
	return func(ctx context.Context, photo json.RawMessage) map[string]any {
		var out map[string]any
		for _, h := range hooks {
			answer := h.answer(ctx, photo)
			if answer == nil {
				continue
			}
			if out == nil {
				out = map[string]any{}
			}
			out[h.id] = answer
		}
		return out
	}
}

// photoColors reads the colors of the original at key, or nil when there's no
// key or they can't be read, so the photo is saved without them; Update
// Data's Colors can add them later.
func photoColors(ctx context.Context, readColors github.ColorReader, key *string) *colors.Summary {
	if key == nil || *key == "" {
		return nil
	}
	ctx, cancel := context.WithTimeout(ctx, publishColorsTimeout)
	defer cancel()
	analysis, msg := readColors(ctx, *key)
	if msg != "" {
		slog.Warn("could not read the photo's colors", "key", *key, "reason", msg)
		return nil
	}
	return &analysis
}

// handleAllPhotosCheck looks for the photo in the body, identified by its file
// name, GPS position and creation date, in ALLPHOTOS.json on GitHub, so a
// photo already in the portfolio isn't uploaded or saved again.
func handleAllPhotosCheck(store *settings.Store, gh *github.Client) http.HandlerFunc {
	return withGitHubBody(store, publishTimeout, "photo", "Couldn't check ALLPHOTOS.json.",
		func(ctx context.Context, _ *http.Request, cfg settings.GitHub, photo github.PhotoIdentity) (any, error) {
			return gh.FindInPullRequest(ctx, cfg, photo)
		})
}
