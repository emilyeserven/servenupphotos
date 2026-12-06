// Package tags registers the Tags plugin: the pipeline's Tags pages, Small Tags and the tag tools
// (Bulk tagging, Tag library, Tag pruning and Tag descriptions), the portfolio's Tags page
// (plugins/tags/docs/README.md), and the tag files, tags/<id>.json, each listing its photos, which Commit
// combines into ALLTAGS.json as a kind of this plugin's own. The tag routes are still the host's
// until they move here.
package tags

import "github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"

// ID is the plugin's folder name under plugins/, the start of its pages' paths, and the folder of
// its photo data files.
const ID = "tags"

// Kind is the tag files: each is a tag, with the IDs of its photos in "photos", so the photo files
// don't list their tags (plugin.DataKind.ListsPhotos). The pages still read and save a photo's
// tags under its "tags" key.
var Kind = plugin.GroupKind(ID, "tag", "ALLTAGS.json")

func init() {
	plugin.Register(plugin.GroupPlugin("Tags", "The Tags pages, Small Tags and the LLM tag tools in the pipeline, and the Tags page on the portfolio.", Kind))
}
