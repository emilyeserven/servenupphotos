// Package genres registers the Genres plugin: the pipeline's Genres pages, Reorganize Genres and
// Genre Suggestions (plugins/genres/docs/README.md), and the genre files, genres/<id>.json, each
// listing its photos, which Commit combines into ALLGENRES.json as a kind of this plugin's own. The
// genre routes are still the host's until they move here.
package genres

import "github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"

// ID is the plugin's folder name under plugins/, the start of its pages' paths, and the folder of
// its photo data files.
const ID = "genres"

// Kind is the genre files: each is a genre, with the IDs of its photos in "photos", so the
// photo files don't list their genres (plugin.DataKind.ListsPhotos). The pages still read and save
// a photo's genres under its "genres" key.
var Kind = plugin.GroupKind(ID, "genre", "ALLGENRES.json")

func init() {
	plugin.Register(plugin.GroupPlugin("Genres", "The Genres pages, Reorganize Genres and Genre Suggestions in the pipeline.", Kind))
}
