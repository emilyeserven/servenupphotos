package github

import (
	"bytes"
	"context"
	"encoding/json"
	"maps"
	"net/http"
	"slices"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
)

// SavedEntries says what SaveEntries saved: the files that changed, in the
// pending changes for the next Commit.
type SavedEntries struct {
	pendingSave
	// Saved is how many of the files changed; the others already had that
	// content.
	Saved int `json:"saved"`
}

// SaveEntries saves each of entries as kind's file named by its key, new or
// replacing the one there, in the pending changes, all in one step: for a
// plugin's own data kinds (plugin.Data's SaveAll), such as Related Photos
// saving every photo's related photos at once. Files that already have that
// content are left as they are. A nil entry removes its file, when there is
// one, such as a photo taken off the Instagram calendar.
func (c *Client) SaveEntries(ctx context.Context, gh settings.GitHub, kind EntryKind, entries map[string]any) (SavedEntries, error) {
	w, perr := c.workspace(ctx, gh)
	if perr != nil {
		return SavedEntries{}, perr
	}
	before := map[string]json.RawMessage{}
	for _, e := range w.entries(kind) {
		before[e.Path] = e.Data
	}
	var changes []ScanChange
	for _, id := range slices.Sorted(maps.Keys(entries)) {
		file := w.root + "/" + kind.Folder + "/" + id + ".json"
		if entries[id] == nil {
			if before[file] != nil {
				changes = append(changes, ScanChange{Path: file, Before: before[file]})
			}
			continue
		}
		b, err := json.MarshalIndent(entries[id], "", "  ")
		if err != nil {
			return SavedEntries{}, publishErr(http.StatusInternalServerError, "Couldn't encode the %s.", kind.Name)
		}
		b = append(b, '\n')
		if !bytes.Equal(before[file], b) {
			changes = append(changes, ScanChange{Path: file, Before: before[file], After: b})
		}
	}
	if len(changes) == 0 {
		return SavedEntries{pendingSave: w.pendingSave(nil)}, nil
	}
	saved, perr := c.saveFiles(w, changes)
	if perr != nil {
		return SavedEntries{}, perr
	}
	return SavedEntries{pendingSave: saved, Saved: len(changes)}, nil
}

// PhotoFiles is every photo file that can be read, as the next Commit will
// have them: for plugins that work from the photos, such as Related Photos
// comparing them (plugin.Data's Photos). It changes nothing.
func (c *Client) PhotoFiles(ctx context.Context, gh settings.GitHub) ([]json.RawMessage, error) {
	scan, perr := c.scanPhotos(ctx, gh)
	if perr != nil {
		return nil, perr
	}
	var out []json.RawMessage
	for _, f := range scan.files {
		if f.err == "" {
			out = append(out, f.content)
		}
	}
	return out, nil
}
