package tags

import (
	"context"
	"encoding/json"
	"net/http"
	"strconv"
	"strings"
	"unicode/utf8"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin/jsonfmt"
)

// TagsResult says where a change to the tag files was saved: in the changes
// waiting for Commit.
type TagsResult struct {
	plugin.Saved
	// Files is how many tag files changed; the others already had it.
	Files int `json:"files"`
}

// tagDescriptionsBody is the body of a tag descriptions save: each
// description by tag ID.
type tagDescriptionsBody struct {
	Descriptions map[string]string `json:"descriptions"`
}

// tagFavoritesBody is the body of a favorite tags save: whether each tag, by
// ID, is a favorite.
type tagFavoritesBody struct {
	Favorites map[string]bool `json:"favorites"`
}

// handleNormalizeNames names every tag whose name isn't its ID by its ID, so
// every tag is named in lowercase kebab-case ("Street Food" becomes
// "street-food"), as changes waiting for Commit.
func (s *server) handleNormalizeNames(w http.ResponseWriter, r *http.Request) {
	step(w, r, 0, "Couldn't rename the tags.", func(ctx context.Context, _ struct{}) (any, error) {
		return s.editTags(ctx, func(tags map[string]tagFile) (map[string]map[string]json.RawMessage, error) {
			edits := map[string]map[string]json.RawMessage{}
			for id, t := range tags {
				if t.Name != id {
					edits[id] = map[string]json.RawMessage{"name": json.RawMessage(jsonfmt.Quote(id))}
				}
			}
			return edits, nil
		})
	})
}

// handleSetDescriptions saves the body's descriptions, by tag ID, as those
// tags' descriptions, trimmed, as changes waiting for Commit. A tag that
// already has its description is left as it is. Nothing is saved when an ID
// isn't a tag or a description is empty or too long.
func (s *server) handleSetDescriptions(w http.ResponseWriter, r *http.Request) {
	step(w, r, maxBody, "Couldn't save the tag descriptions.", func(ctx context.Context, req tagDescriptionsBody) (any, error) {
		if len(req.Descriptions) == 0 {
			return nil, failf(http.StatusBadRequest, "Give at least one tag a description to save.")
		}
		return s.editTags(ctx, func(tags map[string]tagFile) (map[string]map[string]json.RawMessage, error) {
			return descriptionEdits(tags, req.Descriptions)
		})
	})
}

// descriptionEdits is the edits that give each tag in descriptions, by ID,
// its description, failing when one isn't a tag or its description can't
// be one.
func descriptionEdits(tags map[string]tagFile, descriptions map[string]string) (map[string]map[string]json.RawMessage, error) {
	edits := map[string]map[string]json.RawMessage{}
	for _, raw := range sortedKeys(descriptions) {
		t, err := existingTag(tags, raw)
		if err != nil {
			return nil, err
		}
		text := strings.TrimSpace(descriptions[raw])
		switch {
		case text == "":
			return nil, failf(http.StatusBadRequest, "The description for %q is empty.", t.ID)
		case utf8.RuneCountInString(text) > maxTagDescription:
			return nil, failf(http.StatusBadRequest, "The description for %q is longer than %d characters.", t.ID, maxTagDescription)
		}
		edits[t.ID] = map[string]json.RawMessage{"description": json.RawMessage(jsonfmt.Quote(text))}
	}
	return edits, nil
}

// handleSetFavorites saves whether each tag in the body's favorites, by ID,
// is a favorite, as its file's "favorite", as changes waiting for Commit.
// Favorite tags come first in the pipeline's tag lists and the Tags field,
// and at the top of the portfolio's Tags page. Nothing is saved when an ID
// isn't a tag.
func (s *server) handleSetFavorites(w http.ResponseWriter, r *http.Request) {
	step(w, r, maxBody, "Couldn't save the favorite tags.", func(ctx context.Context, req tagFavoritesBody) (any, error) {
		return s.editTags(ctx, func(tags map[string]tagFile) (map[string]map[string]json.RawMessage, error) {
			edits := map[string]map[string]json.RawMessage{}
			for _, raw := range sortedKeys(req.Favorites) {
				t, err := existingTag(tags, raw)
				if err != nil {
					return nil, err
				}
				if t.Favorite != req.Favorites[raw] {
					edits[t.ID] = map[string]json.RawMessage{"favorite": json.RawMessage(strconv.FormatBool(req.Favorites[raw]))}
				}
			}
			return edits, nil
		})
	})
}

// existingTag is the tag whose ID is id, trimmed, or a 404 when there's none.
func existingTag(tags map[string]tagFile, id string) (tagFile, error) {
	t, ok := tags[strings.TrimSpace(id)]
	if !ok {
		return tagFile{}, failf(http.StatusNotFound, "There's no tag with the ID %q. Refresh to see what there is.", strings.TrimSpace(id))
	}
	return t, nil
}

// editTags saves the edits edit makes to the tag files, from the tags as the
// next Commit will have them, as changes waiting for Commit.
func (s *server) editTags(ctx context.Context, edit func(map[string]tagFile) (map[string]map[string]json.RawMessage, error)) (TagsResult, error) {
	tags, err := readTags(ctx, s.data)
	if err != nil {
		return TagsResult{}, err
	}
	edits, err := edit(tags)
	if err != nil {
		return TagsResult{}, err
	}
	saved, err := s.groups.Save(ctx, plugin.GroupSave{Folder: Kind.Folder, Edit: edits})
	if err != nil {
		return TagsResult{}, err
	}
	return TagsResult{Saved: saved.Saved, Files: saved.Files}, nil
}
