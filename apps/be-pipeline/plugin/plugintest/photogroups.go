package plugintest

import (
	"context"
	"encoding/json"
	"maps"
	"slices"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// PhotoGroups stands in for plugin.PhotoGroups: Scan answers Photos, Pick
// answers Picked and keeps what it was asked, and Save keeps what it was
// given and answers Saved.
type PhotoGroups struct {
	// Photos is what Scan answers.
	Photos plugin.PhotoScan
	// Picked is what Pick answers.
	Picked plugin.Pick
	// PickFolder and PickOptions are what the last Pick was asked.
	PickFolder  string
	PickOptions plugin.PickOptions
	// Saves is every save Save was given, in order.
	Saves []plugin.GroupSave
	// Saved is what Save answers.
	Saved plugin.GroupsSaved
	// Err, when set, is what every call fails with.
	Err error
}

// Scan answers Photos.
func (g *PhotoGroups) Scan(context.Context) (plugin.PhotoScan, error) {
	return g.Photos, g.Err
}

// Pick keeps folder and opts and answers Picked.
func (g *PhotoGroups) Pick(_ context.Context, folder string, opts plugin.PickOptions) (plugin.Pick, error) {
	g.PickFolder, g.PickOptions = folder, opts
	return g.Picked, g.Err
}

// Save keeps save and answers Saved.
func (g *PhotoGroups) Save(_ context.Context, save plugin.GroupSave) (plugin.GroupsSaved, error) {
	if g.Err != nil {
		return plugin.GroupsSaved{}, g.Err
	}
	g.Saves = append(g.Saves, save)
	return g.Saved, nil
}

// Scan is a plugin.PhotoScan of photos, each photo file's JSON by name, as
// the pages get it, in dir (such as "data/photos/"), sorted by name, on the
// branch "photo-data" with pull request 1 open. A file that isn't JSON
// can't be read.
func Scan(dir string, photos map[string]string) plugin.PhotoScan {
	scan := plugin.PhotoScan{Branch: "photo-data", PullRequest: &plugin.PullRequest{Number: 1, URL: "https://github.com/o/r/pull/1"}}
	for _, name := range slices.Sorted(maps.Keys(photos)) {
		f := plugin.PhotoFile{Path: dir + name + ".json", Name: name}
		if json.Valid([]byte(photos[name])) {
			f.Data = json.RawMessage(photos[name])
		} else {
			f.Error = "The file isn't valid JSON."
		}
		scan.Files = append(scan.Files, f)
	}
	return scan
}
