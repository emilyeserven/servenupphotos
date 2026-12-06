package github

import (
	"net/http"
	"slices"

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
