package appearance

import (
	"context"
	"net/http"
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// logoTimeout bounds putting an uploaded logo in R2, after it's received.
const logoTimeout = 60 * time.Second

// handleUploadLogo puts the logo in the "image" field of a multipart form in R2 right away, as it
// is, so a PNG keeps its see-through parts, answering with its link and size for the look file to
// point at.
func handleUploadLogo(pictures plugin.Pictures) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		ctx, cancel := context.WithTimeout(r.Context(), logoTimeout)
		defer cancel()
		original, ok := pictures.UploadOriginal(ctx, w, r, Kind.Folder)
		if !ok {
			return
		}
		plugin.WriteJSON(w, http.StatusOK, Logo{URL: original.URL, Width: original.Width, Height: original.Height})
	}
}
