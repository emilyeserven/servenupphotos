package smartalbums

import (
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// addRoutes adds every route of the plugin to r: `PUT /smart-albums/{id}` saves the body's rules
// as the path's album's Smart Album rules, making it a Smart Album, and `DELETE
// /smart-albums/{id}` removes them, making it an album of chosen photos again. Both keep it as a
// change waiting for Commit through s.Data.
func addRoutes(r *plugin.Router, s plugin.Services) {
	plugin.EntryRoutes[SmartAlbum]{
		Data:    s.Data,
		Kind:    Kind,
		Path:    "/smart-albums",
		What:    "Smart Album's rules",
		MaxBody: 256 << 10,
		Valid:   valid,
	}.Add(r)
}
