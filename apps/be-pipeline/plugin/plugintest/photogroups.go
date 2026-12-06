package plugintest

import (
	"context"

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
