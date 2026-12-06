package github

import (
	"context"
	"encoding/json"
	"maps"
	"net/http"
	"path"
	"slices"
	"strings"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// The host side of plugin.PhotoGroups: what a plugin whose groups list their
// photos (Kind.ListsPhotos), such as the Tags plugin, reads and saves
// through, so it never reaches into the workspace itself.

// PhotoScan is every photo file as the next Commit will have them, readable
// or not, each with its groups joined in as the pages get them, and the photo
// data pull request (plugin.PhotoGroups' Scan). It changes nothing.
func (c *Client) PhotoScan(ctx context.Context, gh settings.GitHub) (plugin.PhotoScan, error) {
	scan, perr := c.scanPhotos(ctx, gh)
	if perr != nil {
		return plugin.PhotoScan{}, perr
	}
	out := plugin.PhotoScan{Branch: scan.branch, PullRequest: scanPullRequest(scan), Files: make([]plugin.PhotoFile, 0, len(scan.files))}
	for _, f := range scan.files {
		pf := plugin.PhotoFile{Path: f.path, FileURL: f.fileURL, Name: strings.TrimSuffix(path.Base(f.path), path.Ext(f.path)), Error: f.err}
		if f.err == "" {
			pf.Data = f.pageData()
		}
		out.Files = append(out.Files, pf)
	}
	return out, nil
}

// PickGroupPhotos picks photos with nothing from folder, as Bulk tagging
// picks them (plugin.PhotoGroups' Pick): the first by path and the ones most
// like it (sharing its places, city or country, genres and date), or with
// opts.Any the first ones by path, leaving out opts.Skip's paths. folder is a
// kind whose files list their photos, for photos none of them lists;
// "albums", for photos in no album, where a shared tag counts most
// (relateForAlbum); or "places", for photos without places. It changes
// nothing, and fails for any other folder.
func (c *Client) PickGroupPhotos(ctx context.Context, gh settings.GitHub, folder string, opts plugin.PickOptions) (plugin.Pick, error) {
	in, score, ok := pickRule(folder)
	if !ok {
		return plugin.Pick{}, publishErr(http.StatusInternalServerError, "Photos can't be picked by %q.", folder)
	}
	scan, perr := c.scanPhotos(ctx, gh)
	if perr != nil {
		return plugin.Pick{}, perr
	}
	photos, without := photosWhere(scan, opts.Skip, in)
	pick := plugin.Pick{Branch: scan.branch, PullRequest: scanPullRequest(scan), PhotoFiles: len(scan.files), Without: without, Photos: []plugin.PickedPhoto{}}
	if len(photos) == 0 {
		return pick, nil
	}
	count := bulkTagCount(opts.Count)
	if opts.All {
		count = len(photos)
	}
	if opts.Any {
		pick.Photos = pickFirst(photos, count)
	} else {
		pick.Photos = pickRelated(photos, count, score)
	}
	return pick, nil
}

// pickRule is which photos a pick by folder picks from, the ones with
// nothing from it, and how alike it counts two of them; false when photos
// can't be picked by folder.
func pickRule(folder string) (in func(bulkPhoto) bool, score func(seed, other bulkPhoto) relation, ok bool) {
	switch kind, known := KindByFolder(folder); {
	case folder == Albums.Folder:
		return func(p bulkPhoto) bool { return len(p.albums) == 0 }, relateForAlbum, true
	case folder == Places.Folder:
		return func(p bulkPhoto) bool { return len(p.places) == 0 }, relate, true
	case known && kind.ListsPhotos:
		return func(p bulkPhoto) bool { return len(p.file.listed[folder]) == 0 }, relate, true
	}
	return nil, nil, false
}

// SaveGroupChanges makes save's changes to kind's files and the photo files,
// all as one save in the pending changes (plugin.PhotoGroups' Save): new
// files, top-level keys set in existing ones, deleted ones, photos added to
// or moved between groups (kept in each file's "photos"), and top-level keys
// set in photo files. Nothing is saved when one can't be made, and nothing
// when none changes a file.
func (c *Client) SaveGroupChanges(ctx context.Context, gh settings.GitHub, kind Kind, save plugin.GroupSave) (plugin.GroupsSaved, error) {
	scan, perr := c.scanPhotos(ctx, gh)
	if perr != nil {
		return plugin.GroupsSaved{}, perr
	}
	groups := readableGroups(scan.w.groups()[kind.Folder])
	fileChanges, kept, perr := groupFileChanges(scan.w, kind, groups, save)
	if perr != nil {
		return plugin.GroupsSaved{}, perr
	}
	edits, perr := memberEditsFor(scan, kind, kept, save.Members)
	if perr != nil {
		return plugin.GroupsSaved{}, perr
	}
	fileChanges, perr = scan.w.memberEditsOver(kind, fileChanges, edits)
	if perr != nil {
		return plugin.GroupsSaved{}, perr
	}
	photoChanges, perr := photoFieldChanges(scan, save.PhotoFields)
	if perr != nil {
		return plugin.GroupsSaved{}, perr
	}
	photos := movedPhotos(scan, edits, fileChanges)
	for _, ch := range photoChanges {
		photos[ch.Path] = true
	}
	changes := slices.Concat(fileChanges, photoChanges)
	if len(changes) == 0 {
		return plugin.GroupsSaved{Saved: pluginSaved(scan.w.pendingSave(nil))}, nil
	}
	saved, perr := c.saveFiles(scan.w, changes)
	if perr != nil {
		return plugin.GroupsSaved{}, perr
	}
	return plugin.GroupsSaved{Saved: pluginSaved(saved), Files: len(fileChanges), Photos: len(photos)}, nil
}

// readableGroups is groups that could be read, by ID.
func readableGroups(groups []Group) map[string]Group {
	out := map[string]Group{}
	for _, g := range groups {
		if g.Error == "" {
			out[g.ID] = g
		}
	}
	return out
}

// groupFileChanges is the changes save makes to kind's files, new ones,
// edited ones and deleted ones in that order, each sorted by ID, and the IDs
// of kind's files after them.
func groupFileChanges(w *workspace, kind Kind, groups map[string]Group, save plugin.GroupSave) ([]ScanChange, map[string]bool, *PublishError) {
	kept := map[string]bool{}
	for id := range groups {
		kept[id] = true
	}
	var changes []ScanChange
	for _, id := range slices.Sorted(maps.Keys(save.New)) {
		change, perr := newGroupSaveFile(w, kind, id, save.New[id])
		if perr != nil {
			return nil, nil, perr
		}
		changes, kept[id] = append(changes, change), true
	}
	for _, id := range slices.Sorted(maps.Keys(save.Edit)) {
		change, perr := editedGroupFile(w, kind, groups, id, save.Edit[id])
		if perr != nil {
			return nil, nil, perr
		}
		if change != nil {
			changes = append(changes, *change)
		}
	}
	for _, id := range slices.Sorted(slices.Values(save.Delete)) {
		g, ok := groups[id]
		if !ok {
			return nil, nil, publishErr(http.StatusNotFound, "There's no %s with the ID %q, so nothing was changed.", kind.Name, id)
		}
		current, _ := w.groupFile(g.Path)
		changes = append(changes, ScanChange{Path: g.Path, Before: current})
		delete(kept, id)
	}
	return changes, kept, nil
}

// newGroupSaveFile is the file of a new group of kind with the ID id and the
// content content, failing when its file is there already.
func newGroupSaveFile(w *workspace, kind Kind, id string, content any) (ScanChange, *PublishError) {
	file := w.root + "/" + kind.Folder + "/" + id + ".json"
	if perr := w.ensureAbsent(file); perr != nil {
		return ScanChange{}, perr
	}
	b, err := json.MarshalIndent(content, "", "  ")
	if err != nil {
		return ScanChange{}, publishErr(http.StatusInternalServerError, "Couldn't encode the %s.", kind.Name)
	}
	return ScanChange{Path: file, After: append(b, '\n')}, nil
}

// editedGroupFile is the file of kind's group id with keys set to their
// values, or nil when it has them already.
func editedGroupFile(w *workspace, kind Kind, groups map[string]Group, id string, keys map[string]json.RawMessage) (*ScanChange, *PublishError) {
	g, ok := groups[id]
	if !ok {
		return nil, publishErr(http.StatusNotFound, "There's no %s with the ID %q, so nothing was changed.", kind.Name, id)
	}
	current, _ := w.groupFile(g.Path)
	after, err := withTopLevelKeys(current, keys)
	if err != nil {
		return nil, publishErr(http.StatusConflict, "%s: %s, so nothing was changed.", g.Path, err)
	}
	if string(after) == string(current) {
		return nil, nil
	}
	return &ScanChange{Path: g.Path, Before: current, After: after}, nil
}

// withTopLevelKeys is content, a JSON object, with each of keys set to its
// value, in order of key.
func withTopLevelKeys(content []byte, keys map[string]json.RawMessage) ([]byte, error) {
	out := content
	for _, key := range slices.Sorted(maps.Keys(keys)) {
		var err error
		if out, err = setTopLevelList(out, key, keys[key]); err != nil {
			return nil, err
		}
	}
	return out, nil
}

// memberEditsFor is members as edits to kind's files, by each photo's ID,
// failing when a photo is listed twice, can't be read or has no ID, or a
// group isn't one of kept.
func memberEditsFor(scan baseURLScan, kind Kind, kept map[string]bool, members []plugin.MemberEdit) ([]memberEdit, *PublishError) {
	adds := make([]photoAdds, 0, len(members))
	for _, m := range members {
		for _, id := range m.IDs {
			if !kept[id] {
				return nil, publishErr(http.StatusBadRequest, "%q isn't one of the %ss, so nothing was changed.", id, kind.Name)
			}
		}
		adds = append(adds, photoAdds{path: m.Path, ids: m.IDs, replace: m.Replace})
	}
	return memberEditsOf(scan, adds)
}

// photoFieldChanges is each photo file in fields, by path, with its keys set
// to their values, leaving out the ones that have them already.
func photoFieldChanges(scan baseURLScan, fields map[string]map[string]json.RawMessage) ([]ScanChange, *PublishError) {
	var changes []ScanChange
	for _, p := range slices.Sorted(maps.Keys(fields)) {
		photos, perr := picked(scan, []string{p})
		if perr != nil {
			return nil, perr
		}
		before := photos[0].file.content
		after, err := withTopLevelKeys(before, fields[p])
		if err != nil {
			return nil, publishErr(http.StatusConflict, "%s: %s, so nothing was changed.", p, err)
		}
		if string(after) != string(before) {
			changes = append(changes, ScanChange{Path: p, Before: before, After: after})
		}
	}
	return changes, nil
}

// movedPhotos is the paths of the photos edits move in or out of a group in
// changes.
func movedPhotos(scan baseURLScan, edits []memberEdit, changes []ScanChange) map[string]bool {
	out := map[string]bool{}
	for _, f := range scan.files {
		id, ok := photoID(f.content)
		if ok && slices.ContainsFunc(edits, func(e memberEdit) bool { return e.photo == id }) && movesPhoto(id, changes) {
			out[f.path] = true
		}
	}
	return out
}

// pluginSaved is saved as a plugin gets it.
func pluginSaved(saved pendingSave) plugin.Saved {
	out := plugin.Saved{Branch: saved.Branch, PullRequestURL: saved.PullRequestURL, PullRequestNumber: saved.PullRequestNumber, Changes: []plugin.Change{}}
	for _, ch := range saved.Changes {
		out.Changes = append(out.Changes, plugin.Change(ch))
	}
	return out
}
