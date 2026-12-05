package httpapi

import (
	"bufio"
	"io"
	"net/http"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/storage"
)

// pictureUploadMessage is the answer when a picture a plugin uploads, such as
// a self-portrait or a gear photo, couldn't be put in R2 for a reason R2
// didn't give.
const pictureUploadMessage = "Couldn't upload the picture."

// receivePicture finds the "image" part of a multipart body of up to
// maxBytes and returns its file name and a reader of it, after checking it's
// a picture a plugin can upload (storage.PictureType).
func receivePicture(w http.ResponseWriter, r *http.Request, maxBytes int64) (string, io.Reader, bool) {
	r.Body = http.MaxBytesReader(w, r.Body, maxBytes)
	mr, err := r.MultipartReader()
	if err != nil {
		writeError(w, http.StatusBadRequest, multipartMessage)
		return "", nil, false
	}
	for {
		part, err := mr.NextPart()
		if err != nil {
			writeError(w, http.StatusBadRequest, "Choose a picture to send: the request has none.")
			return "", nil, false
		}
		if part.FormName() != "image" {
			continue
		}
		body := bufio.NewReader(part)
		head, _ := body.Peek(512)
		if storage.PictureType(head) == "" {
			writeError(w, http.StatusUnsupportedMediaType, "The picture must be a JPEG, PNG, WEBP, AVIF, GIF, BMP or TIFF.")
			return "", nil, false
		}
		return part.FileName(), body, true
	}
}
