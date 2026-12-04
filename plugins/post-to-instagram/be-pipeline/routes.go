package posttoinstagram

import (
	"context"
	"errors"
	"log/slog"
	"net/http"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// queueTimeout bounds queuing a post (reading its original from R2, cutting
// it and putting the JPEG back) and posting one now.
const queueTimeout = PostTimeout

// maxCaption is the longest caption Instagram takes, in characters.
const maxCaption = 2200

// maxBody is the largest request body the routes read.
const maxBody = 64 << 10

// imageQuality is the JPEG quality of the image cut for Instagram, which
// recompresses it anyway.
const imageQuality = 92

// server answers the plugin's routes.
type server struct {
	queue     *Queue
	scheduler *Scheduler
	tokens    Tokens
	photos    plugin.Photos
	log       *slog.Logger
	now       func() time.Time
}

// addRoutes adds every route of the plugin to r.
func (s *server) addRoutes(r *plugin.Router) {
	r.HandleFunc("GET /post-to-instagram/queue", s.handleQueue)
	r.HandleFunc("PUT /post-to-instagram/queue/{id}", s.handleQueuePost)
	r.HandleFunc("DELETE /post-to-instagram/queue/{id}", s.handleDeletePost)
	r.HandleFunc("POST /post-to-instagram/queue/{id}/publish", s.handlePublishPost)
	r.HandleFunc("GET /post-to-instagram/settings", s.handleSettings)
	r.HandleFunc("PUT /post-to-instagram/settings", s.handleSaveSettings)
	r.HandleFunc("POST /post-to-instagram/settings/test", s.handleTestSettings)
}

// queueRequest is a post to queue, as the Planned Posts page sends it.
type queueRequest struct {
	// PhotoPath is the photo JSON file the post is of.
	PhotoPath string `json:"photoPath"`
	// PhotoName is the photo's name, as the app shows it.
	PhotoName string `json:"photoName"`
	// OriginalKey is the R2 key of the photo's original JPEG (images.key).
	OriginalKey string `json:"originalKey"`
	// Day is the day of the photo's Instagram post, YYYY-MM-DD.
	Day     string    `json:"day"`
	At      time.Time `json:"at"`
	Caption string    `json:"caption"`
	AltText string    `json:"altText"`
	Crop    Crop      `json:"crop"`
}

// queueList is the answer of GET /post-to-instagram/queue.
type queueList struct {
	Posts []Item `json:"posts"`
}

// problem is what's wrong with the body, or "".
func (b queueRequest) problem() string {
	switch {
	case b.PhotoPath == "" || b.OriginalKey == "":
		return "Pick a photo that has its original JPEG in R2."
	case b.At.IsZero():
		return "Pick a day and time to post."
	case strings.TrimSpace(b.Caption) == "":
		return "Write a caption first."
	case utf8.RuneCountInString(b.Caption) > maxCaption:
		return "Shorten the caption to 2,200 characters, the most Instagram takes."
	case !b.Crop.Valid():
		return "Pick a crop of 4:5, 1:1 or 1.91:1, placed between the start and the end of the photo."
	}
	return ""
}

// handleQueue lists the queued posts, soonest first, with how each stands.
func (s *server) handleQueue(w http.ResponseWriter, _ *http.Request) {
	posts, err := s.queue.List()
	if err != nil {
		s.log.Error("instagram queue: list failed", "err", err)
		plugin.WriteError(w, http.StatusInternalServerError, "Couldn't read the Instagram queue. Check that the backend can read its settings folder.")
		return
	}
	plugin.WriteJSON(w, http.StatusOK, queueList{Posts: posts})
}

// handleQueuePost cuts the photo to a shape Instagram takes, puts the JPEG
// in R2 and adds the post to the queue, or replaces the queued post with the
// path's ID.
func (s *server) handleQueuePost(w http.ResponseWriter, r *http.Request) {
	var body queueRequest
	if !plugin.ReadJSON(w, r, &body, maxBody) {
		return
	}
	if msg := body.problem(); msg != "" {
		plugin.WriteError(w, http.StatusBadRequest, msg)
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), queueTimeout)
	defer cancel()
	img, err := s.photos.CutOriginal(ctx, body.OriginalKey, "instagram", body.PhotoName, imageQuality, body.Crop.Area)
	if err != nil {
		plugin.WriteError(w, http.StatusBadGateway, "Couldn't make the photo's JPEG for Instagram. "+err.Error())
		return
	}
	item, err := s.queue.Put(Item{
		ID: r.PathValue("id"), PhotoPath: body.PhotoPath, PhotoName: body.PhotoName, Day: body.Day,
		At: body.At, Caption: body.Caption, AltText: strings.TrimSpace(body.AltText), Crop: body.Crop, Image: img,
	})
	s.writeQueueResult(w, item, err)
}

// handleDeletePost takes the path's post off the queue. Its JPEG stays in R2.
func (s *server) handleDeletePost(w http.ResponseWriter, r *http.Request) {
	s.writeQueueResult(w, map[string]bool{"deleted": true}, s.queue.Delete(r.PathValue("id")))
}

// handlePublishPost posts the path's queued post now, whatever its time:
// Post now, or Try again after it failed. A failure Instagram gave is still
// a 200, with the post's status failed and its error.
func (s *server) handlePublishPost(w http.ResponseWriter, r *http.Request) {
	ctx, cancel := context.WithTimeout(r.Context(), queueTimeout)
	defer cancel()
	item, err := s.scheduler.Post(ctx, r.PathValue("id"))
	s.writeQueueResult(w, item, err)
}

// writeQueueResult answers a change to the queue.
func (s *server) writeQueueResult(w http.ResponseWriter, result any, err error) {
	switch {
	case errors.Is(err, ErrNotFound):
		plugin.WriteError(w, http.StatusNotFound, "This post isn't in the Instagram queue anymore. Reload the page.")
	case errors.Is(err, ErrBusy):
		plugin.WriteError(w, http.StatusConflict, "This post is posting or already posted, so it can't be changed.")
	case err != nil:
		s.log.Error("instagram queue: save failed", "err", err)
		plugin.WriteError(w, http.StatusInternalServerError, "Couldn't save the Instagram queue. Check that the backend can write to its settings folder.")
	default:
		plugin.WriteJSON(w, http.StatusOK, result)
	}
}
