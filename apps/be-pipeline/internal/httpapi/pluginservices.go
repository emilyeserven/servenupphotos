package httpapi

import (
	"context"
	"encoding/json"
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
	kind, cfg, err := p.kind(folder, "Couldn't save the file.")
	if err != nil {
		return nil, err
	}
	result, err := p.gh.SaveEntry(ctx, cfg, kind, id, entry, p.own(folder).Clash)
	return result, pluginFailure(err)
}

// Delete removes the plugin's file named id in folder, one of its own data
// kinds, answering as the host's delete routes do (github.DeleteEntry).
func (p pluginData) Delete(ctx context.Context, folder, id string) (any, error) {
	kind, cfg, err := p.kind(folder, "Couldn't remove the file.")
	if err != nil {
		return nil, err
	}
	result, err := p.gh.DeleteEntry(ctx, cfg, kind, id, p.own(folder).InUse)
	return result, pluginFailure(err)
}

// List is every readable file of the data kind in folder, the plugin's own
// or any other, as the next Commit will have them (github.EntriesOf).
func (p pluginData) List(ctx context.Context, folder string) ([]json.RawMessage, error) {
	const failed = "Couldn't read the files."
	kind, ok := github.KindIn(folder)
	if !ok {
		return nil, &plugin.Failure{Status: http.StatusInternalServerError, Message: failed, Body: errorBody(failed)}
	}
	cfg, err := p.store.GitHub()
	if err != nil {
		return nil, pluginFailure(settingsFailed(err))
	}
	entries, err := p.gh.EntriesOf(ctx, cfg, kind)
	return entries, pluginFailure(err)
}

// SaveAll saves each of entries as the plugin's file named by its key in
// folder, one of its own data kinds, in one step, leaving out the ones that
// already have that content (github.SaveEntries).
func (p pluginData) SaveAll(ctx context.Context, folder string, entries map[string]any) (any, error) {
	kind, cfg, err := p.kind(folder, "Couldn't save the files.")
	if err != nil {
		return nil, err
	}
	result, err := p.gh.SaveEntries(ctx, cfg, kind, entries)
	return result, pluginFailure(err)
}

// Photos is every readable photo file as the next Commit will have them
// (github.PhotoFiles).
func (p pluginData) Photos(ctx context.Context) ([]json.RawMessage, error) {
	cfg, err := p.store.GitHub()
	if err != nil {
		return nil, pluginFailure(settingsFailed(err))
	}
	photos, err := p.gh.PhotoFiles(ctx, cfg)
	return photos, pluginFailure(err)
}

// TakenNames is every album's and tag's ID and name and every name the
// switched-on plugins keep taken, with why (github.TakenNames).
func (p pluginData) TakenNames(ctx context.Context) (map[string]string, error) {
	cfg, err := p.store.GitHub()
	if err != nil {
		return nil, pluginFailure(settingsFailed(err))
	}
	names, err := p.gh.TakenNames(ctx, cfg)
	return names, pluginFailure(err)
}

// kind is the plugin's data kind kept in folder and the GitHub settings to
// change it with, or the failure to answer with: failed when folder isn't
// one of the plugin's own kinds.
func (p pluginData) kind(folder, failed string) (github.EntryKind, settings.GitHub, error) {
	i := slices.IndexFunc(p.kinds, func(k plugin.DataKind) bool { return k.Folder == folder })
	if i == -1 {
		return github.EntryKind{}, settings.GitHub{}, &plugin.Failure{Status: http.StatusInternalServerError, Message: failed, Body: errorBody(failed)}
	}
	cfg, err := p.store.GitHub()
	if err != nil {
		return github.EntryKind{}, settings.GitHub{}, pluginFailure(settingsFailed(err))
	}
	return github.PluginEntryKind(p.kinds[i]), cfg, nil
}

// own is the plugin's kind kept in folder, for its Clash and InUse checks,
// or an empty kind with neither when folder isn't one of its own.
func (p pluginData) own(folder string) plugin.DataKind {
	i := slices.IndexFunc(p.kinds, func(k plugin.DataKind) bool { return k.Folder == folder })
	if i == -1 {
		return plugin.DataKind{}
	}
	return p.kinds[i]
}

// pluginAlbums changes the album files for one plugin, with the GitHub
// settings from Settings: its own fields (its AlbumFields), and which photos
// are in which albums.
type pluginAlbums struct {
	store *settings.Store
	gh    *github.Client
	keys  []string
}

// AddPhotos makes save's new albums and puts each photo in its albums, in one
// step (github.ApplyAlbumSuggestions).
func (p pluginAlbums) AddPhotos(ctx context.Context, save plugin.AlbumsSave) (any, error) {
	cfg, err := p.store.GitHub()
	if err != nil {
		return nil, pluginFailure(settingsFailed(err))
	}
	suggestions := github.AlbumSuggestions{}
	for _, a := range save.NewAlbums {
		suggestions.NewAlbums = append(suggestions.NewAlbums, github.NewGroup(a))
	}
	for _, ph := range save.Photos {
		suggestions.Photos = append(suggestions.Photos, github.AlbumSuggestionsPhoto(ph))
	}
	result, err := p.gh.ApplyAlbumSuggestions(ctx, cfg, suggestions)
	return result, pluginFailure(err)
}

// SetFields makes each of fields in its album's file as changes waiting for
// Commit (github.SetAlbumFields), refusing a field the plugin doesn't fill.
func (p pluginAlbums) SetFields(ctx context.Context, fields []plugin.AlbumField) (any, error) {
	const failed = "Couldn't save the albums."
	for _, f := range fields {
		if !slices.Contains(p.keys, f.Key) {
			return nil, &plugin.Failure{Status: http.StatusInternalServerError, Message: failed, Body: errorBody(failed)}
		}
	}
	cfg, err := p.store.GitHub()
	if err != nil {
		return nil, pluginFailure(settingsFailed(err))
	}
	result, err := p.gh.SetAlbumFields(ctx, cfg, fields)
	return result, pluginFailure(err)
}

// pluginPlaces changes the place files and the photos' places for a plugin,
// with the GitHub settings from Settings.
type pluginPlaces struct {
	store *settings.Store
	gh    *github.Client
}

// GivePhotos makes save's new places and gives each photo its places, in one
// step (github.ApplyBulkPlaces). save is JSON as the Bulk Places page sends
// it.
func (p pluginPlaces) GivePhotos(ctx context.Context, save json.RawMessage) (any, error) {
	var bulk github.BulkPlaces
	if err := json.Unmarshal(save, &bulk); err != nil {
		const failed = "The places to save aren't valid JSON."
		return nil, &plugin.Failure{Status: http.StatusBadRequest, Message: failed, Body: errorBody(failed)}
	}
	cfg, err := p.store.GitHub()
	if err != nil {
		return nil, pluginFailure(settingsFailed(err))
	}
	result, err := p.gh.ApplyBulkPlaces(ctx, cfg, bulk)
	return result, pluginFailure(err)
}

// LocationNames lists the countries, states and cities in the photo and
// place files that are another name of one (github.PreviewLocationNames), or
// with apply writes each as the name that wins (github.ApplyLocationNames).
func (p pluginPlaces) LocationNames(ctx context.Context, apply bool) (any, error) {
	cfg, err := p.store.GitHub()
	if err != nil {
		return nil, pluginFailure(settingsFailed(err))
	}
	if apply {
		result, err := p.gh.ApplyLocationNames(ctx, cfg)
		return result, pluginFailure(err)
	}
	preview, err := p.gh.PreviewLocationNames(ctx, cfg)
	return preview, pluginFailure(err)
}

// pluginGroups reads the photo files and saves one plugin's groups that list
// their photos (its DataKinds with ListsPhotos), with the GitHub settings
// from Settings.
type pluginGroups struct {
	store *settings.Store
	gh    *github.Client
	kinds []plugin.DataKind
}

// Scan is every photo file, readable or not, with the photo data pull
// request (github.PhotoScan).
func (p pluginGroups) Scan(ctx context.Context) (plugin.PhotoScan, error) {
	cfg, err := p.store.GitHub()
	if err != nil {
		return plugin.PhotoScan{}, pluginFailure(settingsFailed(err))
	}
	scan, err := p.gh.PhotoScan(ctx, cfg)
	return scan, pluginFailure(err)
}

// Pick picks photos with nothing from folder: a kind whose files list their
// photos, the albums or the places (github.PickGroupPhotos).
func (p pluginGroups) Pick(ctx context.Context, folder string, opts plugin.PickOptions) (plugin.Pick, error) {
	cfg, err := p.store.GitHub()
	if err != nil {
		return plugin.Pick{}, pluginFailure(settingsFailed(err))
	}
	pick, err := p.gh.PickGroupPhotos(ctx, cfg, folder, opts)
	return pick, pluginFailure(err)
}

// Save makes save's changes to the plugin's own kind in save.Folder, which
// lists its photos, and to the photo files, in one step
// (github.SaveGroupChanges).
func (p pluginGroups) Save(ctx context.Context, save plugin.GroupSave) (plugin.GroupsSaved, error) {
	kind, ok := github.KindByFolder(save.Folder)
	own := slices.ContainsFunc(p.kinds, func(k plugin.DataKind) bool { return k.Folder == save.Folder && k.ListsPhotos })
	if !ok || !own {
		return plugin.GroupsSaved{}, groupsFailure("Couldn't save the changes.")
	}
	cfg, err := p.store.GitHub()
	if err != nil {
		return plugin.GroupsSaved{}, pluginFailure(settingsFailed(err))
	}
	saved, err := p.gh.SaveGroupChanges(ctx, cfg, kind, save)
	return saved, pluginFailure(err)
}

// groupsFailure is the server error a plugin gets for asking about a folder
// that isn't a kind it can read or save that way.
func groupsFailure(message string) *plugin.Failure {
	return &plugin.Failure{Status: http.StatusInternalServerError, Message: message, Body: errorBody(message)}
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

// UploadOriginal reads the request's picture as the host's uploads do
// (receivePicture) and puts it in R2 as it is (storage.UploadOriginal),
// answering the request itself when it can't.
func (p pluginPictures) UploadOriginal(ctx context.Context, w http.ResponseWriter, r *http.Request, folder string) (plugin.Original, bool) {
	name, body, ok := receivePicture(w, r, maxUploadBytes)
	if !ok {
		return plugin.Original{}, false
	}
	cfg, ok := loadSettings(w, p.store.R2)
	if !ok {
		return plugin.Original{}, false
	}
	o, err := storage.UploadOriginal(ctx, cfg, folder, name, body)
	if err != nil {
		writeR2Result(w, nil, err, pictureUploadMessage)
		return plugin.Original{}, false
	}
	s := o.Subject
	return plugin.Original{
		Key: o.Key, URL: o.URL, Width: o.Width, Height: o.Height,
		Subject: plugin.Box{X: s.X, Y: s.Y, Width: s.Width, Height: s.Height},
	}, true
}

// Crop cuts crop out of an original in R2 and puts it there
// (storage.CropOriginal), answering the request itself when it can't.
func (p pluginPictures) Crop(ctx context.Context, w http.ResponseWriter, original, folder string, crop plugin.Crop, size plugin.CropSize) (plugin.Cropped, bool) {
	cfg, ok := loadSettings(w, p.store.R2)
	if !ok {
		return plugin.Cropped{}, false
	}
	own := storage.Crop{X: crop.X, Y: crop.Y, Width: crop.Width, Height: crop.Height, Fill: crop.Fill}
	up, err := storage.CropOriginal(ctx, cfg, original, folder, own, storage.CropSize{Width: size.Width, Height: size.Height, Quality: size.Quality})
	if err != nil {
		writeR2Result(w, nil, err, pictureUploadMessage)
		return plugin.Cropped{}, false
	}
	return plugin.Cropped{Key: up.Key, URL: up.URL}, true
}

// pluginGitHub reads the GitHub repository from Settings for a plugin.
type pluginGitHub struct {
	store *settings.Store
	gh    *github.Client
}

// Repo is the repository from Settings and its base branch
// (github.RepoBranch).
func (p pluginGitHub) Repo(ctx context.Context) (plugin.Repo, error) {
	cfg, err := p.store.GitHub()
	if err != nil {
		return plugin.Repo{}, pluginFailure(settingsFailed(err))
	}
	name, branch, err := p.gh.RepoBranch(ctx, cfg)
	if err != nil {
		return plugin.Repo{}, pluginFailure(err)
	}
	return plugin.Repo{Name: name, Branch: branch, PhotoDataTitle: github.PullRequestTitle}, nil
}

// Get reads path under the repository from Settings into out
// (github.ReadRepo).
func (p pluginGitHub) Get(ctx context.Context, path, doing string, out any) (http.Header, error) {
	cfg, err := p.store.GitHub()
	if err != nil {
		return nil, pluginFailure(settingsFailed(err))
	}
	header, err := p.gh.ReadRepo(ctx, cfg, path, doing, out)
	return header, pluginFailure(err)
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
