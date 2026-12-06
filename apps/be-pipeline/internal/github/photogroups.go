package github

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"slices"
	"sort"
	"strings"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
)

// PhotoGroups adds albums, tags and genres, by ID, to the photo files at
// Paths.
type PhotoGroups struct {
	Paths  []string `json:"paths"`
	Albums []string `json:"albums"`
	Tags   []string `json:"tags"`
	Genres []string `json:"genres"`
}

// PhotoGroupsResult says where the albums and tags were saved: in the pending
// changes, for the next Commit.
type PhotoGroupsResult struct {
	pendingSave
	// Files is how many photos got something new; the others already had
	// it all.
	Files int `json:"files"`
}

// maxGroupsPerSave caps how many albums or tags one save adds.
const maxGroupsPerSave = 100

// AddPhotoGroups adds each of add's albums that a photo file in add.Paths
// doesn't list yet to its "albums", and each photo to the tag and genre files
// of add's tags and genres that don't list it yet, in the pending
// changes as ReplaceBaseURL saves them. Nothing else in the files changes, and
// nothing is saved when one of them can't be read.
func (c *Client) AddPhotoGroups(ctx context.Context, gh settings.GitHub, add PhotoGroups) (PhotoGroupsResult, error) {
	if perr := validPhotoGroups(add); perr != nil {
		return PhotoGroupsResult{}, perr
	}
	want := map[string]bool{}
	for _, p := range add.Paths {
		want[p] = true
	}
	scan, perr := c.scanPhotos(ctx, gh)
	if perr != nil {
		return PhotoGroupsResult{}, perr
	}

	var photoChanges []ScanChange
	var ids []int
	for _, f := range scan.files {
		if !want[f.path] {
			continue
		}
		delete(want, f.path)
		if f.err != "" {
			return PhotoGroupsResult{}, publishErr(http.StatusConflict,
				"%s couldn't be read (%s), so nothing was changed.", f.path, f.err)
		}
		content, err := withGroups(f.content, add)
		if err != nil {
			return PhotoGroupsResult{}, publishErr(http.StatusConflict, "%s: %s, so nothing was changed.", f.path, err)
		}
		if !bytes.Equal(content, f.content) {
			photoChanges = append(photoChanges, ScanChange{Path: f.path, Before: f.content, After: content})
		}
		id, ok := photoID(f.content)
		if !ok && len(add.Tags)+len(add.Genres) > 0 {
			return PhotoGroupsResult{}, publishErr(http.StatusConflict, "%s has no photo ID, so it can't get tags or genres. Fill in Missing fields on Update Data first.", f.path)
		}
		ids = append(ids, id)
	}
	if len(want) > 0 {
		missing := make([]string, 0, len(want))
		for p := range want {
			missing = append(missing, p)
		}
		sort.Strings(missing)
		return PhotoGroupsResult{}, publishErr(http.StatusNotFound,
			"%s isn't a photo file on %s, so nothing was changed.", strings.Join(missing, ", "), scan.branch)
	}
	memberEdits, groupChanges, perr := addedMembers(scan.w, add, ids)
	if perr != nil {
		return PhotoGroupsResult{}, perr
	}
	if len(photoChanges)+len(groupChanges) == 0 {
		return PhotoGroupsResult{}, publishErr(http.StatusConflict, "Those photos already have those albums, tags and genres, so there's nothing to change.")
	}

	saved, perr := c.saveFiles(scan.w, slices.Concat(photoChanges, groupChanges))
	if perr != nil {
		return PhotoGroupsResult{}, perr
	}
	return PhotoGroupsResult{pendingSave: saved, Files: changedPhotos(photoChanges, memberEdits, groupChanges)}, nil
}

// addedMembers is the edits that add each of the photos with ids to add's
// tags and genres, whose files list their photos (see Kind.ListsPhotos), and
// the tag and genre files they change.
func addedMembers(w *workspace, add PhotoGroups, ids []int) ([]memberEdit, []ScanChange, *PublishError) {
	var edits []memberEdit
	var changes []ScanChange
	for _, k := range []struct {
		kind Kind
		ids  []string
	}{{Tags, add.Tags}, {Genres, add.Genres}} {
		if len(k.ids) == 0 {
			continue
		}
		kindEdits := make([]memberEdit, 0, len(ids))
		for _, id := range ids {
			kindEdits = append(kindEdits, memberEdit{photo: id, ids: k.ids})
		}
		kindChanges, perr := w.memberChanges(k.kind, nil, kindEdits)
		if perr != nil {
			return nil, nil, perr
		}
		edits, changes = append(edits, kindEdits...), append(changes, kindChanges...)
	}
	return edits, changes, nil
}

// changedPhotos is how many photos a save of photoChanges, the photo files
// it changed, and groupChanges, the tag and genre files it changed for
// memberEdits,
// gave something new: each changed photo file, and each photo a changed
// genre file now lists that wasn't among those.
func changedPhotos(photoChanges []ScanChange, memberEdits []memberEdit, groupChanges []ScanChange) int {
	if len(groupChanges) == 0 {
		return len(photoChanges)
	}
	counted := map[int]bool{}
	for _, ch := range photoChanges {
		if id, ok := photoID(ch.Before); ok {
			counted[id] = true
		}
	}
	n := len(photoChanges)
	for _, e := range memberEdits {
		if !counted[e.photo] && movesPhoto(e.photo, groupChanges) {
			counted[e.photo] = true
			n++
		}
	}
	return n
}

// movesPhoto is whether one of changes, group files that list their photos,
// lists the photo with id after the save and not before, or the other way
// round.
func movesPhoto(id int, changes []ScanChange) bool {
	for _, ch := range changes {
		var before, after struct{ Photos []int }
		_ = json.Unmarshal(ch.Before, &before)
		_ = json.Unmarshal(ch.After, &after)
		if slices.Contains(after.Photos, id) != slices.Contains(before.Photos, id) {
			return true
		}
	}
	return false
}

// validPhotoGroups checks there are photos, and albums, tags or genres with
// valid IDs to add to them.
func validPhotoGroups(add PhotoGroups) *PublishError {
	if len(add.Paths) == 0 {
		return publishErr(http.StatusBadRequest, "Choose the photos to add albums, tags or genres to.")
	}
	ids := slices.Concat(add.Albums, add.Tags, add.Genres)
	if len(ids) == 0 {
		return publishErr(http.StatusBadRequest, "Choose albums, tags or genres to add.")
	}
	if len(ids) > maxGroupsPerSave {
		return publishErr(http.StatusBadRequest, "Add up to %d albums, tags and genres at a time.", maxGroupsPerSave)
	}
	seen := map[string]bool{}
	for _, p := range add.Paths {
		if seen[p] {
			return publishErr(http.StatusBadRequest, "%s is listed more than once.", p)
		}
		seen[p] = true
	}
	for _, id := range ids {
		if !groupIDPattern.MatchString(id) || len(id) > maxGroupIDLength {
			return publishErr(http.StatusBadRequest, "%q isn't an album, tag or genre ID.", id)
		}
	}
	return nil
}

// withGroups is content, a photo file, with add's albums added to its
// "albums" list after the IDs it already has. Its tags and genres go in the
// tag and genre files instead (see Kind.ListsPhotos).
func withGroups(content []byte, add PhotoGroups) ([]byte, error) {
	var current struct {
		Albums []string `json:"albums"`
	}
	if err := json.Unmarshal(content, &current); err != nil {
		return nil, fmt.Errorf("its albums aren't a list of IDs")
	}
	merged := appendMissing(current.Albums, add.Albums)
	if len(add.Albums) == 0 || len(merged) == len(current.Albums) {
		return content, nil
	}
	value, err := json.MarshalIndent(merged, "  ", "  ")
	if err != nil {
		return nil, err
	}
	return setTopLevelList(content, "albums", value)
}

// appendMissing is have with each of more it doesn't contain added, in order.
func appendMissing(have, more []string) []string {
	out := append([]string{}, have...)
	for _, id := range more {
		if !slices.Contains(out, id) {
			out = append(out, id)
		}
	}
	return out
}
