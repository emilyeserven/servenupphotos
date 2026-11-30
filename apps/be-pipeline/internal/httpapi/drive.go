package httpapi

import (
	"context"
	"errors"
	"io"
	"log/slog"
	"mime"
	"net/http"
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/gdrive"
)

// driveListTimeout bounds reading what a Google Drive link holds.
const driveListTimeout = 30 * time.Second

// driveFileTimeout bounds downloading one photo from Google Drive to pass on.
const driveFileTimeout = 3 * time.Minute

// driveFilesFunc lists the JPEGs at a Google Drive link (gdrive.Client.Files).
type driveFilesFunc func(ctx context.Context, link string) (gdrive.Listing, error)

// driveOpenFunc starts downloading one shared Drive file (gdrive.Client.Open).
type driveOpenFunc func(ctx context.Context, id string) (gdrive.Download, error)

// handleDriveFiles answers the JPEGs at the Google Drive link in ?link=, a
// shared folder or one shared file, for Bulk Upload's "From Google Drive".
func handleDriveFiles(files driveFilesFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		link := r.URL.Query().Get("link")
		if link == "" {
			writeError(w, http.StatusBadRequest, "Paste a Google Drive link first.")
			return
		}
		ctx, cancel := context.WithTimeout(r.Context(), driveListTimeout)
		defer cancel()
		listing, err := files(ctx, link)
		if err != nil {
			writeDriveError(w, err)
			return
		}
		writeJSON(w, http.StatusOK, listing)
	}
}

// handleDriveFile sends the shared Drive file {id} as a JPEG download named
// as it is in Drive, so Bulk Upload can add it to the upload queue as if it
// had been dropped there.
func handleDriveFile(open driveOpenFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		ctx, cancel := context.WithTimeout(r.Context(), driveFileTimeout)
		defer cancel()
		id := r.PathValue("id")
		d, err := open(ctx, id)
		if err != nil {
			writeDriveError(w, err)
			return
		}
		defer d.Body.Close() //nolint:errcheck // read-only
		if !gdrive.IsJPEGName(d.Name) {
			writeError(w, http.StatusUnsupportedMediaType, "Only JPEG photos are supported.")
			return
		}
		w.Header().Set("Content-Type", "image/jpeg")
		w.Header().Set("Content-Disposition", mime.FormatMediaType("attachment", map[string]string{"filename": d.Name}))
		if _, err := io.Copy(w, io.LimitReader(d.Body, maxUploadBytes)); err != nil {
			slog.Warn("sending drive file failed", "id", id, "err", err)
		}
	}
}

// writeDriveError answers err's message and status when it's one the user
// should see, or that Drive couldn't be read.
func writeDriveError(w http.ResponseWriter, err error) {
	var derr *gdrive.Error
	if errors.As(err, &derr) {
		writeError(w, derr.Status, derr.Message)
		return
	}
	slog.Warn("google drive read failed", "err", err)
	writeError(w, http.StatusBadGateway, "Couldn't read from Google Drive. Try again.")
}
