package metadatagroups

import (
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// server answers the plugin's routes.
type server struct {
	data plugin.Data
}

// addRoutes adds every route of the plugin to r: `PUT /metadata-groups/{id}` saves the body as
// the path's group, new or replacing the one there, refused with a 409 when another group of its
// field has its name, or its parent isn't another group of its field or is in it (Kind's Clash);
// `DELETE /metadata-groups/{id}` removes it, refused with a 409 while other groups are in it
// (Kind's InUse). Both keep it as a change waiting for Commit.
func (s *server) addRoutes(r *plugin.Router) {
	plugin.EntryRoutes[Group]{
		Data:    s.data,
		Kind:    Kind,
		Path:    "/metadata-groups",
		What:    "metadata group",
		MaxBody: 256 << 10,
		Valid: func(body Group, id string) (Group, string) {
			body.ID = id
			return valid(body)
		},
	}.Add(r)
}
