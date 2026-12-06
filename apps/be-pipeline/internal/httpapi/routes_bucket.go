package httpapi

import (
	"net/http"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/storage"
)

// registerBucketRoutes adds the Explore Bucket and Manage Sizes routes: what's in R2, deleting from it, and remaking versions; downloading an original; drawing contact sheets for prompts (an LLM feature, refused while they're off) and deleting them; and measuring Small versions for the Quality Check.
func registerBucketRoutes(mux *http.ServeMux, d routeDeps) {
	mux.HandleFunc("GET /photos/bucket", handleBucketImages(d.store.R2, storage.ListImages))
	mux.HandleFunc("POST /photos/bucket/exif", handleBucketExif(d.extractor, d.store.R2, storage.GetPhoto, cameraOverrides(d.store, d.gh)))
	mux.HandleFunc("DELETE /photos/bucket", handleDeleteBucketImages(d.store.R2, storage.DeleteImage))
	mux.HandleFunc("POST /photos/bucket/versions", handleRegenerateVersions(d.store.R2, storage.RegenerateVersions))
	mux.HandleFunc("GET /photos/bucket/thumbnail-crop", handleThumbnailCrop(d.store.R2, storage.ThumbnailCrop))
	mux.HandleFunc("GET /photos/original", handleOriginal(d.store.R2, storage.GetPhoto))
	mux.HandleFunc("POST /photos/bucket/contact-sheets", requireLLM(d.store, handleContactSheets(d.store.R2, openSheetImage(d.offline.Thumbnail), storage.UploadContactSheets, storage.EnsureContactSheetExpiry)))
	mux.HandleFunc("DELETE /photos/bucket/contact-sheets", handleDeleteContactSheets(d.store.R2, storage.DeleteContactSheets))
	mux.HandleFunc("POST /photos/bucket/sizes", handleImageSizes(d.store.R2, readImageSize(d.offline.Thumbnail)))
}
