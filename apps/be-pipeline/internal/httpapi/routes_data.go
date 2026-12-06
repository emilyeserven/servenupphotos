package httpapi

import (
	"net/http"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/storage"
)

// registerDataRoutes adds the Update Data routes: bulk changes to the photo JSON. Alt Text is an LLM feature, refused while they're off (requireLLM). POST /data/album-suggestions isn't one: it saves albums already reviewed, for Shared Likes as well as Import Book, so it answers either way.
func registerDataRoutes(mux *http.ServeMux, d routeDeps) {
	mux.HandleFunc("POST /data/image-base-url/preview", handlePreviewBaseURL(d.store, d.gh))
	mux.HandleFunc("POST /data/image-base-url", handleReplaceBaseURL(d.store, d.gh))
	mux.HandleFunc("POST /data/camera-overrides/preview", handlePreviewReapplyOverrides(d.store, d.gh))
	mux.HandleFunc("POST /data/camera-overrides", handleReapplyOverrides(d.store, d.gh))
	mux.HandleFunc("POST /data/image-names/preview", handlePreviewImageNames(d.store, d.gh, storage.ListImages))
	mux.HandleFunc("POST /data/image-names", handleRenameImages(d.store, d.gh, storage.ListImages, storage.CopyPhoto))
	mux.HandleFunc("POST /data/alt-text/pick", requireLLM(d.store, handlePickAltTextPhotos(d.store, d.gh)))
	mux.HandleFunc("POST /data/alt-text/preview", requireLLM(d.store, handlePreviewAltText(d.store, d.gh)))
	mux.HandleFunc("POST /data/alt-text", requireLLM(d.store, handleApplyAltText(d.store, d.gh)))
	mux.HandleFunc("POST /data/album-suggestions", handleApplyAlbumSuggestions(d.store, d.gh))
	exifs := newExifCache()
	progress := newReadProgress()
	mux.HandleFunc("GET /data/progress/{task}", handleReadProgress(progress))
	mux.HandleFunc("POST /data/missing-fields/preview", progress.tracked("missing-fields",
		handlePreviewBackfill(d.extractor, d.store, d.gh, storage.GetPhoto, storage.ThumbnailCrop, exifs)))
	mux.HandleFunc("POST /data/missing-fields", progress.tracked("missing-fields",
		handleApplyBackfill(d.extractor, d.store, d.gh, storage.GetPhoto, storage.ThumbnailCrop, exifs)))
	mux.HandleFunc("POST /data/colors/preview", progress.tracked("colors", handlePreviewColors(d.store, d.gh, storage.GetPhoto, d.colors)))
	mux.HandleFunc("POST /data/colors", progress.tracked("colors", handleWriteColors(d.store, d.gh, storage.GetPhoto, d.colors)))
	mux.HandleFunc("POST /data/perceptual-hashes", progress.tracked("perceptual-hashes", handleFillPerceptualHashes(d.store, d.gh, d.hashes)))
	mux.HandleFunc("POST /data/r2-exif/preview", progress.tracked("r2-exif",
		handlePreviewR2Exif(d.extractor, d.store, d.gh, storage.GetPhoto, exifs)))
	mux.HandleFunc("POST /data/r2-exif", handleWriteR2Exif(d.extractor, d.store, d.gh, storage.GetPhoto, replaceOriginal, exifs))
}
