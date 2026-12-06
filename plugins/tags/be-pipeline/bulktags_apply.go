package tags

import (
	"context"
	"net/http"
	"strings"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// NewTag is a tag to make, as the review left it. A tag's name is its ID,
// so Name is ignored, and Hidden is only for albums.
type NewTag struct {
	ID          string `json:"id"`
	Name        string `json:"name"`
	Description string `json:"description"`
	// Parent is the ID of the more general tag it's under, or "" for none.
	Parent string `json:"parent,omitempty"`
	Hidden bool   `json:"hidden,omitempty"`
}

// BulkTagsPhoto is the tags to add to one photo file, by ID.
type BulkTagsPhoto struct {
	Path string   `json:"path"`
	Tags []string `json:"tags"`
}

// BulkTags is what Bulk tagging saves, as the review left it: the new tags to
// make, and the tags to add to each photo.
type BulkTags struct {
	NewTags []NewTag        `json:"newTags"`
	Photos  []BulkTagsPhoto `json:"photos"`
}

// BulkTagsResult says where Bulk tagging's changes were saved: in the
// changes waiting for Commit.
type BulkTagsResult struct {
	plugin.Saved
	// NewTags is how many tags were made.
	NewTags int `json:"newTags"`
	// Photos is how many photo files got tags; the others already had them.
	Photos int `json:"photos"`
}

// applyBulkTags makes the new tags in bulk, each parent before the tags
// under it, and adds the tags to each photo, all as one save in the changes
// waiting for Commit. Nothing is saved when a tag can't be made or a photo
// can't be read.
func (s *server) applyBulkTags(ctx context.Context, bulk BulkTags) (BulkTagsResult, error) {
	if len(bulk.Photos) == 0 {
		return BulkTagsResult{}, failf(http.StatusBadRequest, "Pick at least 1 photo to tag.")
	}
	tags, err := readTags(ctx, s.data)
	if err != nil {
		return BulkTagsResult{}, err
	}
	taken, err := s.data.TakenNames(ctx)
	if err != nil {
		return BulkTagsResult{}, err
	}
	made, err := newTagFiles(tags, taken, bulk.NewTags)
	if err != nil {
		return BulkTagsResult{}, err
	}
	save := plugin.GroupSave{Folder: Kind.Folder, New: made}
	for _, p := range bulk.Photos {
		save.Members = append(save.Members, plugin.MemberEdit{Path: strings.TrimSpace(p.Path), IDs: p.Tags})
	}
	saved, err := s.groups.Save(ctx, save)
	if err != nil {
		return BulkTagsResult{}, err
	}
	if len(saved.Changes) == 0 {
		return BulkTagsResult{}, failf(http.StatusConflict, "Those photos already have those tags, so there's nothing to change.")
	}
	return BulkTagsResult{Saved: saved.Saved, NewTags: len(made), Photos: saved.Photos}, nil
}

// newTagFiles is the file of each of made, new tags, by ID, checked against
// tags, the tags there are, and taken, every name taken (as Data.TakenNames
// gives them). A new tag's parent is one of tags or another of made.
func newTagFiles(tags map[string]tagFile, taken map[string]string, made []NewTag) (map[string]any, error) {
	out := map[string]any{}
	for _, t := range plugin.ParentsFirst(made, func(t NewTag) string { return t.ID }, func(t NewTag) string { return t.Parent }) {
		id, description, parent := strings.TrimSpace(t.ID), strings.TrimSpace(t.Description), strings.TrimSpace(t.Parent)
		if why := checkNewTag(id, description, taken); why != "" {
			return nil, failf(http.StatusConflict, "%s: %s. Nothing was changed.", id, why)
		}
		if _, isTag := tags[parent]; parent != "" && !isTag && out[parent] == nil {
			return nil, failf(http.StatusBadRequest, "%s: There's no tag with the ID %q to be the parent. Nothing was changed.", id, parent)
		}
		out[id] = newTagFile(id, description, parent)
		taken[id] = "a tag has that name"
	}
	return out, nil
}
