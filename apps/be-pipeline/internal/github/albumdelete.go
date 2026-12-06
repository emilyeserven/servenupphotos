package github

import (
	"context"
	"encoding/json"
	"net/http"
	"slices"
	"strings"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
)

// DeleteAlbumResult says where deleting an album was saved: in the pending
// changes, for the next Commit.
type DeleteAlbumResult struct {
	pendingSave
	// Photos is how many photos the album listed.
	Photos int `json:"photos"`
	// Reparented is how many albums inside it moved up to its parent.
	Reparented int `json:"reparented"`
}

// DeleteAlbum deletes the album's file in the pending changes, and moves the
// albums directly inside it up to its own parent (or the top level), all as
// one save. Its photos, photo order, covers, layout and spotlight spots go
// with its file; the photos keep their other albums. Nothing is saved when it
// isn't an album.
func (c *Client) DeleteAlbum(ctx context.Context, gh settings.GitHub, id string) (DeleteAlbumResult, error) {
	scan, perr := c.scanPhotos(ctx, gh)
	if perr != nil {
		return DeleteAlbumResult{}, perr
	}
	albums := scan.w.groups()[Albums.Folder]
	album, perr := readableAlbum(albums, strings.TrimSpace(id))
	if perr != nil {
		return DeleteAlbumResult{}, perr
	}
	current, _ := scan.w.groupFile(album.Path)
	children, perr := childAlbumChanges(scan.w, albums, album)
	if perr != nil {
		return DeleteAlbumResult{}, perr
	}
	gone := ScanChange{Path: album.Path, Before: current}
	saved, perr := c.saveFiles(scan.w, slices.Concat([]ScanChange{gone}, children))
	if perr != nil {
		return DeleteAlbumResult{}, perr
	}
	return DeleteAlbumResult{pendingSave: saved, Photos: len(album.Photos), Reparented: len(children)}, nil
}

// childAlbumChanges is each readable album directly inside album with
// album's own parent as its new "parent".
func childAlbumChanges(w *workspace, albums []Group, album Group) ([]ScanChange, *PublishError) {
	var changes []ScanChange
	for _, child := range albums {
		if child.Parent != album.ID || child.ID == album.ID || child.Error != "" {
			continue
		}
		current, _ := w.groupFile(child.Path)
		content, err := setTopLevel(current, parentKey, parentValue(album.Parent))
		if err != nil {
			return nil, publishErr(http.StatusConflict, "%s: %s, so the album wasn't deleted.", child.Path, err)
		}
		changes = append(changes, ScanChange{Path: child.Path, Before: current, After: content})
	}
	return changes, nil
}

// parentValue is parent as an album file's "parent" holds it: null at the
// top level.
func parentValue(parent string) []byte {
	if parent == "" {
		return []byte("null")
	}
	b, _ := json.Marshal(parent)
	return b
}
