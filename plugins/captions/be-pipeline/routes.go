package captions

import "github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"

// addRoutes adds every route of the plugin to r: `PUT /captions/{id}` saves the body as the
// path's caption template, new or replacing the one there, refused with a 409 when another
// template has its name (Kind's Clash); `DELETE /captions/{id}` removes it. Both keep it as a
// change waiting for Commit. Captions already written from a removed template are kept.
func addRoutes(r *plugin.Router, data plugin.Data) {
	plugin.EntryRoutes[Template]{
		Data:    data,
		Kind:    Kind,
		Path:    "/captions",
		What:    "caption template",
		MaxBody: 256 << 10,
		Valid:   valid,
	}.Add(r)
}

// routes is the plugin's plugin.Plugin.Routes: the save routes, on the host's photo data.
func routes(r *plugin.Router, s plugin.Services) {
	addRoutes(r, s.Data)
}
