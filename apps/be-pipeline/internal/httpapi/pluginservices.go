package httpapi

import (
	"context"
	"errors"
	"net/http"
	"slices"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/github"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/storage"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// pluginData saves one plugin's own data files (its DataKinds) as changes
// waiting for Commit, with the GitHub settings from Settings.
type pluginData struct {
	store *settings.Store
	gh    *github.Client
	kinds []plugin.DataKind
}

// Save saves entry as the plugin's file named id in folder, one of its own
// data kinds, answering as the host's save routes do (github.SaveEntry).
func (p pluginData) Save(ctx context.Context, folder, id string, entry any) (any, error) {
	i := slices.IndexFunc(p.kinds, func(k plugin.DataKind) bool { return k.Folder == folder })
	if i == -1 {
		return nil, &plugin.Failure{Status: http.StatusInternalServerError, Message: "Couldn't save the file.", Body: errorBody("Couldn't save the file.")}
	}
	cfg, err := p.store.GitHub()
	if err != nil {
		return nil, pluginFailure(settingsFailed(err))
	}
	result, err := p.gh.SaveEntry(ctx, cfg, github.PluginEntryKind(p.kinds[i]), id, entry)
	return result, pluginFailure(err)
}

// pluginPictures puts pictures uploaded from the pipeline in R2 for plugins,
// with the R2 settings from Settings.
type pluginPictures struct {
	store *settings.Store
}

// Upload reads the request's picture as the host's uploads do
// (receivePicture), makes its WEBP versions and puts them in R2
// (storage.UploadPicture), answering the request itself when it can't.
func (p pluginPictures) Upload(ctx context.Context, w http.ResponseWriter, r *http.Request, folder string, sizes []plugin.PictureSize) (plugin.Picture, bool) {
	name, body, ok := receivePicture(w, r, maxUploadBytes)
	if !ok {
		return plugin.Picture{}, false
	}
	cfg, ok := loadSettings(w, p.store.R2)
	if !ok {
		return plugin.Picture{}, false
	}
	own := make([]storage.PictureSize, len(sizes))
	for i, s := range sizes {
		own[i] = storage.PictureSize{Suffix: s.Suffix, MaxEdge: s.MaxEdge, Quality: s.Quality}
	}
	pic, err := storage.UploadPicture(ctx, cfg, folder, name, body, own)
	if err != nil {
		writeR2Result(w, nil, err, pictureUploadMessage)
		return plugin.Picture{}, false
	}
	return plugin.Picture{Links: pic.Links, Width: pic.Width, Height: pic.Height}, true
}

// pluginFailure is err as a plugin answers it with plugin.WriteResult: a
// PublishError keeps the status and body writePublishError gives it; any
// other error is left as it is.
func pluginFailure(err error) error {
	var perr *github.PublishError
	if !errors.As(err, &perr) {
		return err
	}
	return &plugin.Failure{
		Status: perr.Status, Message: perr.Message,
		Body: publishErrorAnswer(perr),
	}
}

// errorBody is the {"message": message} answer.
func errorBody(message string) map[string]string {
	return map[string]string{"message": message}
}
