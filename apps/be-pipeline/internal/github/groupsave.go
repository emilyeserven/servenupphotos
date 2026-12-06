package github

import (
	"context"
	"encoding/json"
	"net/http"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
)

// photoAdds is the IDs of one kind's groups to add to one photo file.
type photoAdds struct {
	path string
	ids  []string
	// replace makes ids the photo's groups of the kind, instead of adding them.
	replace bool
}

// groupsSaved is what saveGroupsOnPhotos saved.
type groupsSaved struct {
	pendingSave
	// made is how many group files were made, and photos how many photo
	// files changed.
	made, photos int
}

// saveGroupsOnPhotos makes made, new groups of kind, and adds each of adds'
// IDs to its photo, all as one save in the pending changes. Nothing is saved
// when a group can't be made or a photo can't be read.
func (c *Client) saveGroupsOnPhotos(ctx context.Context, gh settings.GitHub, kind Kind, made []NewGroup, adds []photoAdds) (groupsSaved, *PublishError) {
	scan, perr := c.scanPhotos(ctx, gh)
	if perr != nil {
		return groupsSaved{}, perr
	}
	groups := scan.w.groups()
	groupChanges, perr := newGroupFiles(scan.w, kind, groups, made)
	if perr != nil {
		return groupsSaved{}, perr
	}
	return c.saveMembers(scan, kind, groupChanges, adds)
}

// saveMembers saves made, new files of kind, a kind whose files list their
// photos, with each of adds' photos added to the files of its IDs (or, when
// it replaces, taken out of the others), all as one save in the pending
// changes.
func (c *Client) saveMembers(scan baseURLScan, kind Kind, made []ScanChange, adds []photoAdds) (groupsSaved, *PublishError) {
	edits, perr := memberEditsOf(scan, adds)
	if perr != nil {
		return groupsSaved{}, perr
	}
	changes, perr := scan.w.memberChanges(kind, made, edits)
	if perr != nil {
		return groupsSaved{}, perr
	}
	moved := 0
	for _, e := range edits {
		if movesPhoto(e.photo, changes) {
			moved++
		}
	}
	if len(made)+moved == 0 {
		return groupsSaved{}, publishErr(http.StatusConflict, "Those photos already have those %ss, so there's nothing to change.", kind.Name)
	}
	saved, perr := c.saveFiles(scan.w, changes)
	if perr != nil {
		return groupsSaved{}, perr
	}
	return groupsSaved{pendingSave: saved, made: len(made), photos: moved}, nil
}

// memberEditsOf is adds as edits to the group files that list their photos,
// by each photo's ID, failing when a photo is listed twice or can't be read.
func memberEditsOf(scan baseURLScan, adds []photoAdds) ([]memberEdit, *PublishError) {
	edits := make([]memberEdit, 0, len(adds))
	seen := map[string]bool{}
	for _, p := range adds {
		if seen[p.path] {
			return nil, publishErr(http.StatusBadRequest, "%s is listed more than once.", p.path)
		}
		seen[p.path] = true
		photos, perr := picked(scan, []string{p.path})
		if perr != nil {
			return nil, perr
		}
		id, ok := photoID(photos[0].file.content)
		if !ok {
			return nil, publishErr(http.StatusConflict, "%s has no photo ID, so nothing was changed. Fill in Missing fields on Update Data first.", p.path)
		}
		edits = append(edits, memberEdit{photo: id, ids: p.ids, replace: p.replace})
	}
	return edits, nil
}

// newGroupFiles is a new file of kind for each of made, as CreateGroup checks
// and writes them, parents first. A tag's name is its ID. groups gets each
// one as it's made, so a later one can be under it.
func newGroupFiles(w *workspace, kind Kind, groups map[string][]Group, made []NewGroup) ([]ScanChange, *PublishError) {
	var changes []ScanChange
	for _, t := range parentsFirst(made) {
		if kind == Tags {
			t.Name = t.ID
		}
		change, perr := newGroupFile(w, kind, groups, t)
		if perr != nil {
			return nil, perr
		}
		changes = append(changes, change)
	}
	return changes, nil
}

// newGroupFile is the file of t, a new group of kind, checked as CreateGroup
// checks it, and adds t to groups.
func newGroupFile(w *workspace, kind Kind, groups map[string][]Group, t NewGroup) (ScanChange, *PublishError) {
	content, perr := validGroup(kind, t)
	if perr == nil {
		perr = checkCollision(groups, t)
	}
	if perr == nil && content.Parent != nil {
		perr = checkParent(kind, groups[kind.Folder], content.ID, *content.Parent)
	}
	if perr != nil {
		return ScanChange{}, publishErr(perr.Status, "%s: %s Nothing was changed.", t.ID, perr.Message)
	}
	file := w.root + "/" + kind.Folder + "/" + content.ID + ".json"
	if perr := w.ensureAbsent(file); perr != nil {
		return ScanChange{}, perr
	}
	b, _ := json.MarshalIndent(fileContent(kind, content), "", "  ")
	groups[kind.Folder] = append(groups[kind.Folder], Group{ID: content.ID, Name: content.Name, Parent: t.Parent, Path: file})
	return ScanChange{Path: file, After: append(b, '\n')}, nil
}

// parentsFirst is groups with each one after the new group it's under, when
// that's one of them too (plugin.ParentsFirst).
func parentsFirst(groups []NewGroup) []NewGroup {
	return plugin.ParentsFirst(groups, func(g NewGroup) string { return g.ID }, func(g NewGroup) string { return g.Parent })
}

