package lenses

import (
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// addRoutes adds every route of the plugin to r: `PUT /lenses/{id}` saves the body as the path's
// custom lens, new or replacing the one there, refused with a 409 when another lens has its name
// (Kind's Clash); `DELETE /lenses/{id}` removes it. Both keep it as a change waiting for Commit.
// Photos given a removed lens keep what it wrote until Update Data applies the field rules
// again, which puts their EXIF values back.
func addRoutes(r *plugin.Router, data plugin.Data) {
	plugin.EntryRoutes[CustomLens]{
		Data:    data,
		Kind:    Kind,
		Path:    "/lenses",
		What:    "custom lens",
		MaxBody: 64 << 10,
		Valid: func(body CustomLens, id string) (CustomLens, string) {
			body.ID = id
			return valid(body)
		},
	}.Add(r)
}
