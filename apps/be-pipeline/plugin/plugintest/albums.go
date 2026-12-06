package plugintest

import (
	"context"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// Albums stands in for plugin.Albums: it keeps the fields the last SetFields
// was given and answers how many album files they name.
type Albums struct {
	// Fields is what the last SetFields was given, or nil when it wasn't
	// called.
	Fields []plugin.AlbumField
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
