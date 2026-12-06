// Package plugintest has stand-ins for the host services a plugin's tests
// hand its routes, so each plugin doesn't write its own.
package plugintest

import (
	"context"
	"encoding/json"
)

// Data stands in for plugin.Data: it keeps what the last Save, SaveAll or
// Delete was given, List answers Files and Photos answers PhotoFiles. Saves
// and deletes always answer as changed.
type Data struct {
	// Files are what List answers: the kind's other files, as the next Commit
	// would have them.
	Files []json.RawMessage
	// Folder and ID are where the last Save or Delete went.
	Folder, ID string
	// Entry is what the last Save was given, or nil when nothing was saved.
	Entry any
	// Deleted is whether Delete was called.
	Deleted bool
	// PhotoFiles are what Photos answers: the photo files, as the next
	// Commit would have them.
	PhotoFiles []json.RawMessage
	// Saved is what the last SaveAll was given, by file ID, or nil when it
	// wasn't called.
	Saved map[string]any
	// Taken is what TakenNames answers: lowercased names and IDs, with why.
	Taken map[string]string
}

// List answers Files, whatever the folder.
func (d *Data) List(context.Context, string) ([]json.RawMessage, error) {
	return d.Files, nil
}

// Save keeps folder, id and entry, and answers as a change.
func (d *Data) Save(_ context.Context, folder, id string, entry any) (any, error) {
	d.Folder, d.ID, d.Entry = folder, id, entry
	return map[string]bool{"changed": true}, nil
}

// Delete keeps folder and id, marks Deleted, and answers as a change.
func (d *Data) Delete(_ context.Context, folder, id string) (any, error) {
	d.Folder, d.ID, d.Deleted = folder, id, true
	return map[string]bool{"changed": true}, nil
}

// SaveAll keeps folder and entries, and answers how many were saved.
func (d *Data) SaveAll(_ context.Context, folder string, entries map[string]any) (any, error) {
	d.Folder, d.Saved = folder, entries
	return map[string]int{"saved": len(entries)}, nil
}

// Photos answers PhotoFiles.
func (d *Data) Photos(context.Context) ([]json.RawMessage, error) {
	return d.PhotoFiles, nil
}

// TakenNames answers Taken.
func (d *Data) TakenNames(context.Context) (map[string]string, error) {
	return d.Taken, nil
}
