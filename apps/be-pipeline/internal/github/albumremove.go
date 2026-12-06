package github

import (
	"context"
	"encoding/json"
	"net/http"
	"slices"
	"sort"
	"strings"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
)

// RemovedPhotosResult says where taking photos out of an album was saved: in
// the pending changes, for the next Commit.
type RemovedPhotosResult struct {
	pendingSave
	// Photos is how many photos were taken out of the album.
	Photos int `json:"photos"`
}

// RemoveAlbumPhotos takes the photos with photoIDs out of the album file's
// "photos", photo order, covers and layout (dropping a row left with neither
// photos nor text), as one save in the pending changes. Each photo keeps its
// other albums. It fails when an ID isn't a photo's, or the photo isn't in
// the album itself (only in an album inside it).
func (c *Client) RemoveAlbumPhotos(ctx context.Context, gh settings.GitHub, id string, photoIDs []int) (RemovedPhotosResult, error) {
	if perr := checkRemovedPhotos(photoIDs); perr != nil {
		return RemovedPhotosResult{}, perr
	}
	scan, perr := c.scanPhotos(ctx, gh)
	if perr != nil {
		return RemovedPhotosResult{}, perr
	}
	album, perr := readableAlbum(scan.w.groups()[Albums.Folder], strings.TrimSpace(id))
	if perr != nil {
		return RemovedPhotosResult{}, perr
	}
	gone := map[int]bool{}
	for _, photoID := range photoIDs {
		gone[photoID] = true
	}
	if perr := checkInAlbum(scan, album, gone); perr != nil {
		return RemovedPhotosResult{}, perr
	}
	albumFile, perr := albumChanges(scan.w, albumWithout(album, gone))
	if perr != nil {
		return RemovedPhotosResult{}, perr
	}
	saved, perr := c.saveFiles(scan.w, albumFile)
	if perr != nil {
		return RemovedPhotosResult{}, perr
	}
	return RemovedPhotosResult{pendingSave: saved, Photos: len(gone)}, nil
}

// checkRemovedPhotos fails when there are no photos to remove, or an ID isn't
// a photo ID or is listed twice.
func checkRemovedPhotos(photoIDs []int) *PublishError {
	if len(photoIDs) == 0 {
		return publishErr(http.StatusBadRequest, "Choose the photos to remove from the album.")
	}
	return checkPhotoIDs(photoIDs, "the photos to remove")
}

// checkInAlbum fails when a photo in gone, by ID, isn't a readable photo
// file in scan, or album's file doesn't list it.
func checkInAlbum(scan baseURLScan, album Group, gone map[int]bool) *PublishError {
	found := map[int]bool{}
	for _, f := range scan.files {
		if id, ok := photoID(f.content); ok && gone[id] && f.err == "" {
			found[id] = slices.Contains(album.Photos, id)
		}
	}
	var missing []int
	for photoID := range gone {
		in, ok := found[photoID]
		if !ok {
			missing = append(missing, photoID)
		} else if !in {
			return publishErr(http.StatusConflict, "Photo %d isn't in %s itself, so it can't be removed from it. It may be in an album inside it.", photoID, album.Name)
		}
	}
	if len(missing) > 0 {
		sort.Ints(missing)
		return publishErr(http.StatusNotFound, "There's no photo with the ID %d. Refresh to see what there is.", missing[0])
	}
	return nil
}

// albumWithout is the edits that take the photos in gone out of album's
// "photos" and photo order, leaving out the ones that don't change. Its covers
// and layout, the Album Layouts plugin's own files, keep the photos, which its
// pages leave out once they aren't in the album.
func albumWithout(album Group, gone map[int]bool) []albumEdit {
	var edits []albumEdit
	if kept := withoutPhotos(album.PhotoOrder, gone); len(kept) != len(album.PhotoOrder) {
		value, _ := json.Marshal(kept)
		edits = append(edits, albumEdit{album: album, key: photoOrderKey, value: value})
	}
	if kept := withoutPhotos(album.Photos, gone); len(kept) != len(album.Photos) {
		edits = append(edits, albumEdit{album: album, key: photosKey, value: photoIDList(kept)})
	}
	return edits
}

// photosKey is an album file's list of its photos, by ID (see
// Kind.ListsPhotos).
const photosKey = "photos"

// withoutPhotos is ids without the ones in gone, never nil.
func withoutPhotos(ids []int, gone map[int]bool) []int {
	return slices.DeleteFunc(append([]int{}, ids...), func(id int) bool { return gone[id] })
}
