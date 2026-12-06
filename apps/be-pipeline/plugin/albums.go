package plugin

import (
	"context"
	"encoding/json"
)

// AlbumField is the new value of one top-level field of an album file, such
// as the spotlight zones that show the album.
type AlbumField struct {
	// Album is the album's ID.
	Album string
	// Key is the field's name in the album file, one of the plugin's
	// AlbumFields.
	Key string
	// Value is the field's new value as JSON.
	Value json.RawMessage
}

// Albums changes the fields of the host's album files that a plugin's pages
// fill (its Plugin.AlbumFields). The album files themselves are read with
// Data.List("albums").
type Albums interface {
	// SetFields makes each of fields in its album's file, in order, as
	// changes waiting for Commit, leaving alone the files that already have
	// them. The result is what the host's album saves answer (the files that
	// changed, before and after, and how many as "files"), for WriteResult.
	// A field that isn't one of the plugin's AlbumFields, or an album that
	// isn't there or can't be read, is a *Failure and nothing is saved.
	SetFields(ctx context.Context, fields []AlbumField) (any, error)
}
