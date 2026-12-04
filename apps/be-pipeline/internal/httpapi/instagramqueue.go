package httpapi

import (
	"context"
	"errors"
	"log/slog"
	"net/http"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/instagram"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/storage"
)

// instagramQueueTimeout bounds queuing a post (reading its original from R2,
// cutting it and putting the JPEG back) and posting one now.
const instagramQueueTimeout = instagram.PostTimeout

// maxInstagramCaption is the longest caption Instagram takes, in characters.
const maxInstagramCaption = 2200

// instagramImageFunc cuts a photo's original for Instagram and puts it in
// R2; storage.InstagramImage in production.
type instagramImageFunc func(ctx context.Context, cfg settings.R2, key, name string, crop instagram.Crop) (instagram.Image, error)

// instagramQueueBody is a post to queue, as the Planned Posts page sends it.
type instagramQueueBody struct {
	// PhotoPath is the photo JSON file the post is of.
	PhotoPath string `json:"photoPath"`
	// PhotoName is the photo's name, as the app shows it.
	PhotoName string `json:"photoName"`
	// OriginalKey is the R2 key of the photo's original JPEG (images.key).
	OriginalKey string `json:"originalKey"`
	// Day is the day of the photo's Instagram post, YYYY-MM-DD.
	Day     string         `json:"day"`
	At      time.Time      `json:"at"`
	Caption string         `json:"caption"`
	AltText string         `json:"altText"`
	Crop    instagram.Crop `json:"crop"`
}

// instagramQueueList is the answer of GET /instagram/queue.
type instagramQueueList struct {
	Posts []instagram.Item `json:"posts"`
}

// problem is what's wrong with the body, or "".
func (b instagramQueueBody) problem() string {
	switch {
	case b.PhotoPath == "" || b.OriginalKey == "":
		return "Pick a photo that has its original JPEG in R2."
	case b.At.IsZero():
		return "Pick a day and time to post."
	case strings.TrimSpace(b.Caption) == "":
		return "Write a caption first."
	case utf8.RuneCountInString(b.Caption) > maxInstagramCaption:
		return "Shorten the caption to 2,200 characters, the most Instagram takes."
	case !b.Crop.Valid():
		return "Pick a crop of 4:5, 1:1 or 1.91:1, placed between the start and the end of the photo."
	}
	return ""
}

// handleInstagramQueue lists the queued Instagram posts, soonest first,
// with how each stands.
func handleInstagramQueue(queue *instagram.Queue) http.HandlerFunc {
	return func(w http.ResponseWriter, _ *http.Request) {
		posts, err := queue.List()
		if err != nil {
			slog.Error("instagram queue: list failed", "err", err)
			writeError(w, http.StatusInternalServerError, "Couldn't read the Instagram queue. Check that the backend can read its settings folder.")
			return
		}
		writeJSON(w, http.StatusOK, instagramQueueList{Posts: posts})
	}
}

// handleQueueInstagramPost cuts the photo to a shape Instagram takes, puts
// the JPEG in R2 and adds the post to the queue, or replaces the queued post
// with the path's ID.
func handleQueueInstagramPost(store *settings.Store, queue *instagram.Queue, cut instagramImageFunc) http.HandlerFunc {
	return withBody("post", maxSettingsBytes, func(w http.ResponseWriter, r *http.Request, body instagramQueueBody) {
		if msg := body.problem(); msg != "" {
			writeError(w, http.StatusBadRequest, msg)
			return
		}
		withSettings(store.R2, instagramQueueTimeout, func(ctx context.Context, w http.ResponseWriter, r *http.Request, cfg settings.R2) {
			img, err := cut(ctx, cfg, body.OriginalKey, body.PhotoName, body.Crop)
			if err != nil {
				writeR2Result(w, nil, err, "Couldn't make the photo's JPEG for Instagram.")
				return
			}
			item, err := queue.Put(instagram.Item{
				ID: r.PathValue("id"), PhotoPath: body.PhotoPath, PhotoName: body.PhotoName, Day: body.Day,
				At: body.At, Caption: body.Caption, AltText: strings.TrimSpace(body.AltText), Crop: body.Crop, Image: img,
			})
			writeQueueResult(w, item, err)
		})(w, r)
	})
}

// handleDeleteInstagramPost takes the path's post off the queue. Its JPEG
// stays in R2.
func handleDeleteInstagramPost(queue *instagram.Queue) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		writeQueueResult(w, map[string]bool{"deleted": true}, queue.Delete(r.PathValue("id")))
	}
}

// handlePublishInstagramPost posts the path's queued post now, whatever its
// time: Post now, or Try again after it failed. A failure Instagram gave is
// still a 200, with the post's status failed and its error.
func handlePublishInstagramPost(scheduler *instagram.Scheduler) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		ctx, cancel := context.WithTimeout(r.Context(), instagramQueueTimeout)
		defer cancel()
		item, err := scheduler.Post(ctx, r.PathValue("id"))
		writeQueueResult(w, item, err)
	}
}

// writeQueueResult answers a change to the queue.
func writeQueueResult(w http.ResponseWriter, result any, err error) {
	switch {
	case errors.Is(err, instagram.ErrNotFound):
		writeError(w, http.StatusNotFound, "This post isn't in the Instagram queue anymore. Reload the page.")
	case errors.Is(err, instagram.ErrBusy):
		writeError(w, http.StatusConflict, "This post is posting or already posted, so it can't be changed.")
	case err != nil:
		slog.Error("instagram queue: save failed", "err", err)
		writeError(w, http.StatusInternalServerError, "Couldn't save the Instagram queue. Check that the backend can write to its settings folder.")
	default:
		writeJSON(w, http.StatusOK, result)
	}
}

// checkInstagram checks an Instagram token by asking which account it's
// for, as Settings' Test connection.
func checkInstagram(api *instagram.Client) func(context.Context, settings.Instagram) storage.CheckResult {
	return func(ctx context.Context, cfg settings.Instagram) storage.CheckResult {
		if cfg.Token == "" {
			return storage.CheckResult{Message: "Paste an Instagram access token first."}
		}
		me, err := api.Me(ctx, cfg.Token)
		if err != nil {
			return storage.CheckResult{Message: err.Error()}
		}
		return storage.CheckResult{OK: true, Message: "Connected to Instagram as @" + me.Username + "."}
	}
}
