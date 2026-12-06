// Package tags registers the Tags plugin: the pipeline's Tags pages, Small Tags and the tag tools
// (Bulk tagging, Tag library, Tag pruning and Tag descriptions) with their routes, the portfolio's Tags
// page (plugins/tags/docs/README.md), and the tag files, tags/<id>.json, each listing its photos,
// which Commit combines into ALLTAGS.json as a kind of this plugin's own.
package tags

import (
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// ID is the plugin's folder name under plugins/, the start of its pages' and routes' paths, and
// the folder of its photo data files.
const ID = "tags"

// Kind is the tag files: each is a tag, with the IDs of its photos in "photos", so the photo files
// don't list their tags (plugin.DataKind.ListsPhotos). The pages still read and save a photo's
// tags under its "tags" key.
var Kind = plugin.GroupKind(ID, "tag", "ALLTAGS.json")

func init() {
	p := plugin.GroupPlugin("Tags", "The Tags pages, Small Tags and the LLM tag tools in the pipeline, and the Tags page on the portfolio.", Kind)
	p.Routes = func(r *plugin.Router, s plugin.Services) {
		(&server{data: s.Data, groups: s.PhotoGroups}).addRoutes(r)
	}
	// Every tag tool reads every photo file, so the BFF waits as long as
	// they may take.
	p.Timeouts = map[string]time.Duration{"/" + ID + "/": toolTimeout}
	plugin.Register(p)
}
