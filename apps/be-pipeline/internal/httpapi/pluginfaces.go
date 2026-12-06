package httpapi

import (
	"context"
	"errors"
	"image"
	"net/http"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/storage"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/versions"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// Original reads the original JPEG at key from R2, turned upright, for a
// plugin such as Face Pixelation, which looks for faces on it.
func (p pluginPhotos) Original(ctx context.Context, key string) (image.Image, error) {
	cfg, err := p.store.R2()
	if err != nil {
		return nil, err
	}
	return originalImage(ctx, cfg, key, storage.GetPhoto)
}

// SavedFaces reads the areas pixelated on the versions of the original at
// key from its Square Thumbnail's R2 metadata (storage.SavedFaces).
func (p pluginPhotos) SavedFaces(ctx context.Context, key string) (plugin.Faces, error) {
	cfg, err := p.store.R2()
	if err != nil {
		return nil, err
	}
	return savedFaces(ctx, cfg, key, storage.SavedFaces)
}

// savedFacesFunc reads the faces pixelated on a photo's versions in R2;
// storage.SavedFaces in production.
type savedFacesFunc func(ctx context.Context, cfg settings.R2, key string) (versions.Faces, error)

// originalImage downloads the original at key with get and decodes it
// upright. A photo that can't be read is a *plugin.Failure with the status
// and message the page shows.
func originalImage(ctx context.Context, cfg settings.R2, key string, get getPhotoFunc) (image.Image, error) {
	photo, err := get(ctx, cfg, key)
	if err != nil {
		return nil, photoFailure(getPhotoError(err))
	}
	defer photo.Close() //nolint:errcheck // read-only
	img, err := versions.Decode(photo)
	if err != nil {
		return nil, photoFailure(http.StatusUnprocessableEntity, "Couldn't read the original JPEG.")
	}
	return img, nil
}

// savedFaces reads the faces saved with the versions of the photo at key
// with read, answering an R2 failure as a *plugin.Failure with the status
// writeR2Result gives it.
func savedFaces(ctx context.Context, cfg settings.R2, key string, read savedFacesFunc) (plugin.Faces, error) {
	faces, err := read(ctx, cfg, key)
	var uploadErr *storage.UploadError
	if errors.As(err, &uploadErr) {
		return nil, photoFailure(uploadErrorStatus(uploadErr), uploadErr.Message)
	}
	return faces, err
}

// photoFailure is a failure to read a photo from R2, as a plugin answers it.
func photoFailure(status int, message string) *plugin.Failure {
	return &plugin.Failure{Status: status, Message: message, Body: errorBody(message)}
}
