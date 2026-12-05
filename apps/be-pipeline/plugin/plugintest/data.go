// Package plugintest has stand-ins for the host services a plugin's tests
// hand its routes, so each plugin doesn't write its own.
package plugintest

import (
	"context"
	"encoding/json"
)

// Data stands in for plugin.Data: it keeps what the last Save or Delete was
// given, and List answers Files. Saves and deletes always answer as changed.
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
