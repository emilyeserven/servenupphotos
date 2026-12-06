package github

import (
	"encoding/json"
	"strings"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin/jsonfmt"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// pluginEntriesWithoutPhoto is each file of a plugin's data kinds that names
// photo, with it taken out as the plugin's WithoutPhoto says, whether the
// plugin is on or off.
func pluginEntriesWithoutPhoto(w *workspace, photo plugin.DeletedPhoto) []ScanChange {
	var changes []ScanChange
	for _, k := range pluginKinds() {
		if k.plugin.WithoutPhoto == nil {
			continue
		}
		for _, e := range w.entries(PluginEntryKind(*k.plugin)) {
			if change, ok := withoutPhotoChange(k.plugin, e, photo); ok {
				changes = append(changes, change)
			}
		}
	}
	return changes
}

// withoutPhotoChange is the change to the plugin file e when kind's
// WithoutPhoto takes photo out of it: the file written back, or deleted when
// WithoutPhoto answers nil. ok is false when the file is unreadable or
// unchanged.
func withoutPhotoChange(kind *plugin.DataKind, e Entry, photo plugin.DeletedPhoto) (ScanChange, bool) {
	if e.Error != "" {
		return ScanChange{}, false
	}
	cleaned, changed := kind.WithoutPhoto(e.Data, photo)
	if !changed {
		return ScanChange{}, false
	}
	if cleaned == nil {
		return ScanChange{Path: e.Path, Before: e.Data}, true
	}
	b, err := json.MarshalIndent(cleaned, "", "  ")
	if err != nil {
		return ScanChange{}, false
	}
	return ScanChange{Path: e.Path, Before: e.Data, After: jsonfmt.File(append(b, '\n'))}, true
}

// pluginOriginalKey is the R2 key of the unedited original a plugin's data file
// keeps for the photo being deleted (DataKind.OriginalImage), or "" when none
// does.
func pluginOriginalKey(w *workspace, photo plugin.DeletedPhoto) string {
	for _, k := range pluginKinds() {
		if k.plugin.OriginalImage == nil {
			continue
		}
		for _, e := range w.entries(PluginEntryKind(*k.plugin)) {
			if e.Error != "" {
				continue
			}
			if key := strings.TrimSpace(k.plugin.OriginalImage(e.Data, photo)); key != "" {
				return key
			}
		}
	}
	return ""
}
