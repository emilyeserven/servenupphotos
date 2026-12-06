package tags

import (
	"context"
	"encoding/json"
	"net/http"
	"slices"
	"strings"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin/jsonfmt"
)

// TagLibraryResult says where the Tag library's changes were saved: in the
// changes waiting for Commit.
type TagLibraryResult struct {
	plugin.Saved
	// Made is how many tag files were made, and Deleted how many were
	// deleted, merged, renamed or removed.
	Made    int `json:"made"`
	Deleted int `json:"deleted"`
	// Edited is how many kept tags got a new parent or description.
	Edited int `json:"edited"`
	// Photos is how many photo files had their tags or notes changed.
	Photos int `json:"photos"`
}

// PruneTagsResult says where Tag pruning's changes were saved: in the
// changes waiting for Commit.
type PruneTagsResult struct {
	plugin.Saved
	// Deleted is how many tag files were deleted, merged or removed.
	Deleted int `json:"deleted"`
	// Reparented is how many tags got a new parent, the ones the changes
	// asked for and the ones under a deleted tag.
	Reparented int `json:"reparented"`
	// Photos is how many photo files had their tags changed.
	Photos int `json:"photos"`
}

// pruneTagsSave is the body of a Tag pruning save: the reviewed changes, and
// the notes to add to photos.
type pruneTagsSave struct {
	PruneTags
	Notes []PhotoNote `json:"notes"`
}

// pruneTagAnswerBody is the body of a Tag pruning or Tag library preview:
// the LLM's pasted answer.
type pruneTagAnswerBody struct {
	Answer string `json:"answer"`
}

// handlePreviewPrune reads the LLM's pasted answer suggesting tags to merge,
// remove and put under others, and says what each would do, without saving
// anything.
func (s *server) handlePreviewPrune(w http.ResponseWriter, r *http.Request) {
	step(w, r, maxBody, "Couldn't read the answer.", func(ctx context.Context, req pruneTagAnswerBody) (any, error) {
		return s.previewPruneTags(ctx, req.Answer)
	})
}

// handleApplyPrune merges, removes and reparents the reviewed tags, and adds
// the notes to photos, as changes waiting for Commit: a merged or removed
// tag's file is deleted, the photos listing it get the tag it went into (or
// lose it), and the tags under it go under that tag (or its parent).
func (s *server) handleApplyPrune(w http.ResponseWriter, r *http.Request) {
	step(w, r, maxBody, "Couldn't change the tags.", func(ctx context.Context, req pruneTagsSave) (any, error) {
		prune := cleanPrune(req.PruneTags)
		if prune.size()+len(req.Notes) == 0 {
			return nil, failf(http.StatusBadRequest, "Pick at least one change to make to the tags.")
		}
		counts, err := s.applyLibrary(ctx, TagLibrary{PruneTags: prune, Notes: req.Notes})
		if err != nil {
			return nil, err
		}
		return PruneTagsResult{Saved: counts.Saved, Deleted: counts.Deleted, Reparented: counts.Edited, Photos: counts.Photos}, nil
	})
}

// handlePreviewLibrary reads the LLM's pasted answer with changes to the
// whole tag library, and says what each would do, without saving anything.
func (s *server) handlePreviewLibrary(w http.ResponseWriter, r *http.Request) {
	step(w, r, maxLibraryBody, "Couldn't read the answer.", func(ctx context.Context, req pruneTagAnswerBody) (any, error) {
		return s.previewTagLibrary(ctx, req.Answer)
	})
}

// handleApplyLibrary saves the reviewed changes to the tag library, as
// changes waiting for Commit.
func (s *server) handleApplyLibrary(w http.ResponseWriter, r *http.Request) {
	step(w, r, maxLibraryBody, "Couldn't change the tags.", func(ctx context.Context, req TagLibrary) (any, error) {
		req = cleanLibrary(req)
		if req.size() == 0 {
			return nil, failf(http.StatusBadRequest, "Pick at least one change to make to the tags.")
		}
		return s.applyLibrary(ctx, req)
	})
}

// applyLibrary makes every change in req, as the review left it, all as one
// save in the changes waiting for Commit. Nothing is saved when a change
// can't be made or a photo file can't be read.
func (s *server) applyLibrary(ctx context.Context, req TagLibrary) (TagLibraryResult, error) {
	l, err := s.librarian(ctx)
	if err != nil {
		return TagLibraryResult{}, err
	}
	if err := allReadable(l.scan, "the tags weren't changed"); err != nil {
		return TagLibraryResult{}, err
	}
	if err := l.run(l.steps(req)); err != nil {
		return TagLibraryResult{}, err
	}
	save, counts := l.save()
	saved, err := s.groups.Save(ctx, save)
	if err != nil {
		return TagLibraryResult{}, err
	}
	counts.Saved, counts.Photos = saved.Saved, saved.Photos
	return counts, nil
}

// save is the save that makes the changes: each new tag's file, each gone
// tag's file deleted, each kept tag's file with its new parent or
// description, each photo whose tags change moved to its tags after the
// changes, and each noted photo's notes, counted in a TagLibraryResult.
func (l *tagLibrarian) save() (plugin.GroupSave, TagLibraryResult) {
	save := plugin.GroupSave{Folder: Kind.Folder, New: map[string]any{}, Edit: map[string]map[string]json.RawMessage{}, PhotoFields: map[string]map[string]json.RawMessage{}}
	var counts TagLibraryResult
	for _, id := range l.sortedIDs() {
		switch {
		case l.added[id] && l.isGone(id):
		case l.added[id]:
			save.New[id] = newTagFile(id, l.descriptionOf(id), l.parentOf(id))
			counts.Made++
		case l.isGone(id):
			save.Delete = append(save.Delete, id)
			counts.Deleted++
		default:
			if edit := l.tagEdit(id); len(edit) > 0 {
				save.Edit[id] = edit
				counts.Edited++
			}
		}
	}
	for _, p := range sortedKeys(l.photos) {
		if tags := l.tagsOf(p); !slices.Equal(tags, l.photos[p]) {
			save.Members = append(save.Members, plugin.MemberEdit{Path: p, IDs: tags, Replace: true})
		}
		if notes := l.notes[p]; len(notes) > 0 {
			text := strings.Join(slices.Concat(nonEmpty(l.current[p].notes), notes), "\n\n")
			save.PhotoFields[p] = map[string]json.RawMessage{photoNotesKey: json.RawMessage(jsonfmt.Quote(text))}
		}
	}
	return save, counts
}

// photoNotesKey is the photo file field that holds the photographer-only
// notes: text for the pipeline that the portfolio never shows.
const photoNotesKey = "notes"

// tagEdit is the keys of id's file, a kept tag's, that the changes set: its
// parent and its description, when they change.
func (l *tagLibrarian) tagEdit(id string) map[string]json.RawMessage {
	edit := map[string]json.RawMessage{}
	if parent := l.parentOf(id); parent != l.tags[id].Parent {
		edit["parent"] = parentValue(parent)
	}
	if d, ok := l.described[id]; ok {
		edit["description"] = json.RawMessage(jsonfmt.Quote(d))
	}
	return edit
}

// parentValue is parent as a tag file's "parent" holds it: null at the top
// level.
func parentValue(parent string) json.RawMessage {
	if parent == "" {
		return json.RawMessage("null")
	}
	return json.RawMessage(jsonfmt.Quote(parent))
}

// nonEmpty is s as a list, empty when s is "".
func nonEmpty(s string) []string {
	if strings.TrimSpace(s) == "" {
		return nil
	}
	return []string{strings.TrimSpace(s)}
}

// sortedIDs is every tag's ID, sorted.
func (p *tagPruner) sortedIDs() []string {
	return sortedKeys(p.tags)
}

// isGone is whether id is a tag pruning merges or removes.
func (p *tagPruner) isGone(id string) bool {
	_, gone := p.gone[id]
	return gone
}
