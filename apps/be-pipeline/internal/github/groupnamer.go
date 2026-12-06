package github

import (
	"maps"
	"net/http"
	"slices"
	"strings"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// BulkTagSkipped is a name in an answer that can't be a group, with why.
type BulkTagSkipped = plugin.SkippedName

// BulkTagPhotoPlan is what an answer adds to one photo, such as genres for
// Genre Suggestions.
type BulkTagPhotoPlan struct {
	Path string `json:"path"`
	Name string `json:"name"`
	// Add is the IDs of the groups (such as genres) to add to it, existing and new,
	// in the answer's order.
	Add []string `json:"add"`
	// Already is the IDs of the ones the answer names that it already has.
	Already []string         `json:"already"`
	Skipped []BulkTagSkipped `json:"skipped"`
}

// groupNamer sorts the names in an answer into existing groups of one kind
// (albums, genres), new ones and ones that can't be used (plugin.GroupNames).
type groupNamer struct {
	*plugin.GroupNames
}

// newGroupNamer is a groupNamer for kind, among groups and the names
// switched-on plugins keep taken (see Client.takenNames), lowercased, with
// why.
func newGroupNamer(kind Kind, groups map[string][]Group, pluginNames map[string]string) *groupNamer {
	own := map[string]string{}
	for _, g := range groups[kind.Folder] {
		if g.Error == "" {
			own[g.ID] = g.Name
		}
	}
	taken := map[string]string{}
	for _, k := range organizeKinds() {
		if k == kind {
			continue
		}
		for _, g := range groups[k.Folder] {
			taken[g.ID], taken[strings.ToLower(strings.TrimSpace(g.Name))] = "a "+k.Name+" has that name", "a "+k.Name+" has that name"
		}
	}
	maps.Copy(taken, pluginNames)
	return &groupNamer{GroupNames: plugin.NewGroupNames(own, taken)}
}

// sort says what name is: an existing group's ID, a new one's ID, or why it
// can't be one.
func (n *groupNamer) sort(name string) (id string, fresh bool, reason string) {
	return n.Sort(name)
}

// cleanTagName is plugin.CleanGroupName.
var cleanTagName = plugin.CleanGroupName

// tagID is plugin.GroupID: name as a tag ID.
var tagID = plugin.GroupID

// picked is the readable photo files at paths, in that order, 1 to
// maxBulkTagPhotos of them.
func picked(scan baseURLScan, paths []string) ([]bulkPhoto, *PublishError) {
	return pickedUpTo(scan, paths, maxBulkTagPhotos)
}

// pickedUpTo is the readable photo files at paths, in that order, at least one
// and at most limit of them, or any number when limit is 0.
func pickedUpTo(scan baseURLScan, paths []string, limit int) ([]bulkPhoto, *PublishError) {
	if len(paths) == 0 {
		return nil, publishErr(http.StatusBadRequest, "Pick at least 1 photo.")
	}
	if limit > 0 && len(paths) > limit {
		return nil, publishErr(http.StatusBadRequest, "Pick 1 to %d photos.", limit)
	}
	var out []bulkPhoto
	for _, p := range paths {
		i := slices.IndexFunc(scan.files, func(f photoFile) bool { return f.path == p })
		if i < 0 {
			return nil, publishErr(http.StatusNotFound, "%s isn't a photo file on %s. Pick the photos again.", p, scan.branch)
		}
		if f := scan.files[i]; f.err != "" {
			return nil, publishErr(http.StatusConflict, "%s couldn't be read (%s).", p, f.err)
		}
		out = append(out, readBulkPhoto(scan.files[i]))
	}
	return out, nil
}

// planNames is what names, the answer's names for p, add to it, where have
// is the IDs it lists already. onFresh is told each new ID and the name it
// was made from, every time one comes up.
func (n *groupNamer) planNames(p bulkPhoto, have, names []string, onFresh func(id, name string)) BulkTagPhotoPlan {
	plan := n.Plan(have, names, onFresh)
	return BulkTagPhotoPlan{Path: p.file.path, Name: p.name, Add: plan.Add, Already: plan.Already, Skipped: plan.Skipped}
}
