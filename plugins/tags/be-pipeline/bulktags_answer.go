package tags

import (
	"context"
	"net/http"
	"slices"
	"strings"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// bulkTagAnswerPhoto is one photo in a Bulk tagging answer and the tags it names for it.
type bulkTagAnswerPhoto struct {
	// Photo is the photo's name, as the prompt lists it.
	Photo string   `json:"photo"`
	Tags  []string `json:"tags"`
}

// bulkTagAnswer is the JSON the Bulk tagging prompt asks the LLM for.
type bulkTagAnswer struct {
	Photos      []bulkTagAnswerPhoto `json:"photos"`
	Definitions []struct {
		Tag        string `json:"tag"`
		Definition string `json:"definition"`
		// Parent is the more general tag a local term belongs under.
		Parent string `json:"parent"`
	} `json:"definitions"`
}

// parseBulkTagAnswer reads the Bulk tagging JSON in text, the LLM's answer.
func parseBulkTagAnswer(text string) (bulkTagAnswer, error) {
	var answer bulkTagAnswer
	if err := plugin.ParseLLMAnswer(text, &answer); err != nil {
		return answer, failf(http.StatusBadRequest, "%s", err.Error())
	}
	if len(answer.Photos) == 0 {
		return answer, failf(http.StatusBadRequest, "The answer has no photos in it. Ask the LLM to answer with tags for each photo.")
	}
	return answer, nil
}

// BulkTagPhotoPlan is what the answer adds to one photo.
type BulkTagPhotoPlan struct {
	Path string `json:"path"`
	Name string `json:"name"`
	// Add is the IDs of the tags to add to it, existing and new, in the
	// answer's order.
	Add []string `json:"add"`
	// Already is the IDs of the ones the answer names that it already has.
	Already []string             `json:"already"`
	Skipped []plugin.SkippedName `json:"skipped"`
}

// BulkTagNew is a tag the answer names that isn't one yet.
type BulkTagNew struct {
	ID          string `json:"id"`
	Description string `json:"description"`
	// Parent is the ID of the more general tag the answer puts it under, or
	// "" for none.
	Parent string `json:"parent"`
	// ParentOnly is true for a tag made only to be another new tag's parent.
	ParentOnly bool `json:"parentOnly"`
}

// BulkTagsPreview is what pasting the LLM's answer would do: the tags each
// photo gets and the new tags to make.
type BulkTagsPreview struct {
	Photos  []BulkTagPhotoPlan `json:"photos"`
	NewTags []BulkTagNew       `json:"newTags"`
	// Unknown is the photos in the answer that aren't any photo file's, which
	// are skipped.
	Unknown []string `json:"unknown"`
	// Others is the photos in the answer that weren't picked, found among
	// every photo, which the review shows after the picked ones.
	Others []plugin.PickedPhoto `json:"others"`
}

// previewBulkTags reads answer, the LLM's JSON for the photos at paths (as
// the pick picked them), and says which tags each would get, which are new
// and which can't be tags. It only reads.
func (s *server) previewBulkTags(ctx context.Context, paths []string, answer string) (BulkTagsPreview, error) {
	parsed, err := parseBulkTagAnswer(answer)
	if err != nil {
		return BulkTagsPreview{}, err
	}
	scan, err := s.groups.Scan(ctx)
	if err != nil {
		return BulkTagsPreview{}, err
	}
	picked, err := pickedPhotos(scan, paths)
	if err != nil {
		return BulkTagsPreview{}, err
	}
	names, err := s.tagNames(ctx)
	if err != nil {
		return BulkTagsPreview{}, err
	}
	return planBulkTags(scan, picked, parsed, names), nil
}

// planBulkTags is what parsed, the answer for the picked photos, does to
// them and to the other photos in scan it names, with names sorting its tag
// names.
func planBulkTags(scan plugin.PhotoScan, picked []photo, parsed bulkTagAnswer, names *bulkTagNamer) BulkTagsPreview {
	photos, unknown := answeredPhotos(scan, picked, parsed.names())
	defs := parsed.definitions()
	preview := BulkTagsPreview{Photos: []BulkTagPhotoPlan{}, Unknown: unknown, Others: []plugin.PickedPhoto{}}
	for _, p := range photos {
		preview.Photos = append(preview.Photos, names.plan(p, parsed, defs))
	}
	for _, p := range photos[len(picked):] {
		preview.Others = append(preview.Others, plugin.PickedPhoto{Path: p.Path, FileURL: p.FileURL, Name: p.Name, Data: p.Data, Related: []string{}})
	}
	preview.NewTags = append([]BulkTagNew{}, names.newTags()...)
	return preview
}

// names is the photo names the answer lists, as it wrote them.
func (a bulkTagAnswer) names() []string {
	return plugin.AnswerNames(a.Photos, func(p bulkTagAnswerPhoto) string { return p.Photo })
}

// definitions reads the answer's definitions by the ID each defined tag gets.
func (a bulkTagAnswer) definitions() map[string]BulkTagNew {
	out := map[string]BulkTagNew{}
	for _, d := range a.Definitions {
		if id := plugin.GroupID(plugin.CleanGroupName(d.Tag)); id != "" {
			out[id] = BulkTagNew{Description: strings.TrimSpace(d.Definition), Parent: strings.TrimSpace(d.Parent)}
		}
	}
	return out
}

// pickedPhotos is the readable photo files at paths, in that order, at least
// one of them.
func pickedPhotos(scan plugin.PhotoScan, paths []string) ([]photo, error) {
	if len(paths) == 0 {
		return nil, failf(http.StatusBadRequest, "Pick at least 1 photo.")
	}
	out := make([]photo, 0, len(paths))
	for _, p := range paths {
		i := slices.IndexFunc(scan.Files, func(f plugin.PhotoFile) bool { return f.Path == p })
		if i < 0 {
			return nil, failf(http.StatusNotFound, "%s isn't a photo file on %s. Pick the photos again.", p, scan.Branch)
		}
		if f := scan.Files[i]; f.Error != "" {
			return nil, failf(http.StatusConflict, "%s couldn't be read (%s).", p, f.Error)
		}
		out = append(out, readPhoto(scan.Files[i]))
	}
	return out, nil
}

// answeredPhotos is picked followed by every other readable photo file that
// names (the photos the answer lists) calls by its name, each once, so an
// answer written for another batch of photos still applies to the photos it
// names. unknown is the names that aren't any photo file's, each once, as
// the answer wrote them.
func answeredPhotos(scan plugin.PhotoScan, picked []photo, names []string) (all []photo, unknown []string) {
	all = slices.Clone(picked)
	unknown = []string{}
	for _, name := range names {
		if plugin.MatchName(name) == "" || slices.ContainsFunc(all, func(p photo) bool { return plugin.SameName(name, p.Name) }) {
			continue
		}
		i := slices.IndexFunc(scan.Files, func(f plugin.PhotoFile) bool { return f.Error == "" && plugin.SameName(name, f.Name) })
		switch {
		case i >= 0:
			all = append(all, readPhoto(scan.Files[i]))
		case !slices.Contains(unknown, name):
			unknown = append(unknown, name)
		}
	}
	return all, unknown
}

// bulkTagNamer sorts the names in an answer into existing tags, new ones and
// ones that can't be used (plugin.GroupNames), and keeps the new tags and
// their definitions.
type bulkTagNamer struct {
	*plugin.GroupNames
	defs     map[string]BulkTagNew
	newOrder []string
}

// tagNames is a bulkTagNamer for the tags as the next Commit will have
// them, among every name the albums, genres and switched-on plugins keep
// taken.
func (s *server) tagNames(ctx context.Context) (*bulkTagNamer, error) {
	tags, err := readTags(ctx, s.data)
	if err != nil {
		return nil, err
	}
	taken, err := s.data.TakenNames(ctx)
	if err != nil {
		return nil, err
	}
	return newBulkTagNamer(tags, taken), nil
}

// newBulkTagNamer is a bulkTagNamer for tags among taken, lowercased IDs and
// names with why, as Data.TakenNames gives them.
func newBulkTagNamer(tags map[string]tagFile, taken map[string]string) *bulkTagNamer {
	own := map[string]string{}
	for id, t := range tags {
		own[id] = t.Name
	}
	return &bulkTagNamer{GroupNames: plugin.NewGroupNames(own, taken), defs: map[string]BulkTagNew{}}
}

// plan is the tags the answer gives p.
func (n *bulkTagNamer) plan(p photo, answer bulkTagAnswer, defs map[string]BulkTagNew) BulkTagPhotoPlan {
	var names []string
	for _, a := range answer.Photos {
		if plugin.SameName(a.Photo, p.Name) {
			names = append(names, a.Tags...)
		}
	}
	plan := n.Plan(p.tags, names, func(id, _ string) { n.addNew(id, defs[id]) })
	return BulkTagPhotoPlan{Path: p.Path, Name: p.Name, Add: plan.Add, Already: plan.Already, Skipped: plan.Skipped}
}

// addNew lists id as a new tag, once, with the answer's definition of it.
func (n *bulkTagNamer) addNew(id string, def BulkTagNew) {
	if _, ok := n.defs[id]; ok {
		return
	}
	def.ID = id
	n.defs[id] = def
	n.newOrder = append(n.newOrder, id)
}

// newTags is the new tags, each parent that isn't a tag yet first, made only
// to be under it, with the answer's definitions as their descriptions.
func (n *bulkTagNamer) newTags() []BulkTagNew {
	var parents, children []BulkTagNew
	for _, id := range n.newOrder {
		def := n.defs[id]
		def.Parent = n.parentOf(def)
		if n.isMissing(def.Parent) && !slices.ContainsFunc(parents, func(p BulkTagNew) bool { return p.ID == def.Parent }) {
			parents = append(parents, BulkTagNew{ID: def.Parent, ParentOnly: true})
		}
		children = append(children, def)
	}
	slices.SortStableFunc(children, func(a, b BulkTagNew) int { return parentRank(b, children) - parentRank(a, children) })
	return append(parents, children...)
}

// isMissing is whether id, a parent's ID, is neither a tag nor a new one.
func (n *bulkTagNamer) isMissing(id string) bool {
	_, isTag := n.Own[id]
	_, isNew := n.defs[id]
	return id != "" && !isTag && !isNew
}

// parentOf is the ID of the tag def says it goes under, or "" when it gives
// none, or one that can't be a tag or is itself.
func (n *bulkTagNamer) parentOf(def BulkTagNew) string {
	if def.Parent == "" {
		return ""
	}
	id, _, reason := n.Sort(def.Parent)
	if reason != "" || id == def.ID {
		return ""
	}
	return id
}

// parentRank is 1 when t is another new tag's parent, so it's made first.
func parentRank(t BulkTagNew, all []BulkTagNew) int {
	if slices.ContainsFunc(all, func(o BulkTagNew) bool { return o.Parent == t.ID }) {
		return 1
	}
	return 0
}
