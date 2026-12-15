package plugintest

import (
	"context"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// Albums stands in for plugin.Albums: it keeps the fields the last SetFields
// was given and answers how many album files they name, and keeps the save
// the last AddPhotos was given.
type Albums struct {
	// Added is what the last AddPhotos was given, or nil when it wasn't
	// called.
	Added *plugin.AlbumsSave
	// Fields is what the last SetFields was given, or nil when it wasn't
	// called.
	Fields []plugin.AlbumField
}

// AddPhotos keeps save, and answers how many albums it makes as "newAlbums"
// and how many photos it names as "photos".
func (a *Albums) AddPhotos(_ context.Context, save plugin.AlbumsSave) (any, error) {
	a.Added = &save
	return map[string]int{"newAlbums": len(save.NewAlbums), "photos": len(save.Photos)}, nil
}

// SetFields keeps fields, and answers how many albums they change as
// "files".
func (a *Albums) SetFields(_ context.Context, fields []plugin.AlbumField) (any, error) {
	a.Fields = fields
	albums := map[string]bool{}
	for _, f := range fields {
		albums[f.Album] = true
	}
	return map[string]int{"files": len(albums)}, nil
}
