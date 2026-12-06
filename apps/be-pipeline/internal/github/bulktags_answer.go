package github

import (
	"context"
	"maps"
	"net/http"
	"slices"
	"strings"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// bulkTagAnswer is the JSON the Bulk Tagging prompt asks the LLM for.
type bulkTagAnswer struct {
	Photos []struct {
		// Photo is the photo's name, as the prompt lists it.
		Photo string   `json:"photo"`
		Tags  []string `json:"tags"`
	} `json:"photos"`
	Definitions []struct {
		Tag        string `json:"tag"`
		Definition string `json:"definition"`
		// Parent is the more general tag a local term belongs under.
		Parent string `json:"parent"`
	} `json:"definitions"`
}

// parseBulkTagAnswer reads the Bulk Tagging JSON in text, the LLM's answer.
func parseBulkTagAnswer(text string) (bulkTagAnswer, *PublishError) {
	var answer bulkTagAnswer
	if perr := parseLLMAnswer(text, &answer); perr != nil {
		return answer, perr
	}
	if len(answer.Photos) == 0 {
		return answer, publishErr(http.StatusBadRequest, "The answer has no photos in it. Ask the LLM to answer with tags for each photo.")
	}
	return answer, nil
}

// names is the photo names the answer lists, as it wrote them.
func (a bulkTagAnswer) names() []string {
	out := make([]string, 0, len(a.Photos))
	for _, p := range a.Photos {
		out = append(out, p.Photo)
	}
	return out
}

// BulkTagSkipped is a name in the answer that can't be a tag, with why.
type BulkTagSkipped = plugin.SkippedName

// BulkTagPhotoPlan is what the answer adds to one photo: tags for Bulk
// Tagging, genres for Genre Suggestions.
type BulkTagPhotoPlan struct {
	Path string `json:"path"`
	Name string `json:"name"`
	// Add is the IDs of the tags (or genres) to add to it, existing and new,
	// in the answer's order.
	Add []string `json:"add"`
	// Already is the IDs of the ones the answer names that it already has.
	Already []string         `json:"already"`
	Skipped []BulkTagSkipped `json:"skipped"`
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
	Others []BulkTagPhoto `json:"others"`
}

// groupNamer sorts the names in an answer into existing tags, new ones and
// ones that can't be used (plugin.GroupNames). The new tags and their
// definitions are kept for Bulk Tagging.
type groupNamer struct {
	*plugin.GroupNames
	defs     map[string]BulkTagNew
	newOrder []string
}

// newGroupNamer is a groupNamer for kind, among groups and the names
// switched-on plugins keep taken (see Client.takenNames), lowercased, with
// why.
func newGroupNamer(kind Kind, groups map[string][]Group, pluginNames map[string]string) *groupNamer {
	own := map[string]string{}
	for _, g := range groups[kind.Folder] {
		if g.Error == "" {
			own[g.ID] = g.Name
		}
	}
	taken := map[string]string{}
	for _, k := range organizeKinds() {
		if k == kind {
			continue
		}
		for _, g := range groups[k.Folder] {
			taken[g.ID], taken[strings.ToLower(strings.TrimSpace(g.Name))] = "a "+k.Name+" has that name", "a "+k.Name+" has that name"
		}
	}
	maps.Copy(taken, pluginNames)
	return &groupNamer{GroupNames: plugin.NewGroupNames(own, taken), defs: map[string]BulkTagNew{}}
}

// sort says what name is: an existing tag's ID, a new one's ID, or why it
// can't be one.
func (n *groupNamer) sort(name string) (id string, fresh bool, reason string) {
	return n.Sort(name)
}

// cleanTagName is plugin.CleanGroupName.
var cleanTagName = plugin.CleanGroupName

// tagID is plugin.GroupID: name as a tag ID.
var tagID = plugin.GroupID

// addNew lists id as a new tag, once, with the answer's definition of it.
func (n *groupNamer) addNew(id string, def BulkTagNew) {
	if _, ok := n.defs[id]; ok {
		return
	}
	def.ID = id
	n.defs[id] = def
	n.newOrder = append(n.newOrder, id)
}

// definitions reads the answer's definitions by the ID each defined tag gets.
func (n *groupNamer) definitions(answer bulkTagAnswer) map[string]BulkTagNew {
	out := map[string]BulkTagNew{}
	for _, d := range answer.Definitions {
		if id := tagID(cleanTagName(d.Tag)); id != "" {
			out[id] = BulkTagNew{Description: strings.TrimSpace(d.Definition), Parent: strings.TrimSpace(d.Parent)}
		}
	}
	return out
}

// newTags is the new tags, each parent that isn't a tag yet first, made only
// to be under it, with the answer's definitions as their descriptions.
func (n *groupNamer) newTags() []BulkTagNew {
	var parents, children []BulkTagNew
	for _, id := range n.newOrder {
		def := n.defs[id]
		def.Parent = n.parentOf(def)
		if n.isMissing(def.Parent) && !slices.ContainsFunc(parents, func(p BulkTagNew) bool { return p.ID == def.Parent }) {
			parents = append(parents, BulkTagNew{ID: def.Parent, ParentOnly: true})
		}
		children = append(children, def)
	}
	slices.SortStableFunc(children, func(a, b BulkTagNew) int { return n.parentRank(b, children) - n.parentRank(a, children) })
	return append(parents, children...)
}

// isMissing is whether id, a parent's ID, is neither a tag nor a new one.
func (n *groupNamer) isMissing(id string) bool {
	_, isTag := n.Own[id]
	_, isNew := n.defs[id]
	return id != "" && !isTag && !isNew
}

// parentOf is the ID of the tag def says it goes under, or "" when it gives
// none, or one that can't be a tag or is itself.
func (n *groupNamer) parentOf(def BulkTagNew) string {
	if def.Parent == "" {
		return ""
	}
	id, _, reason := n.sort(def.Parent)
	if reason != "" || id == def.ID {
		return ""
	}
	return id
}

// parentRank is 1 when t is another new tag's parent, so it's made first.
func (n *groupNamer) parentRank(t BulkTagNew, all []BulkTagNew) int {
	if slices.ContainsFunc(all, func(o BulkTagNew) bool { return o.Parent == t.ID }) {
		return 1
	}
	return 0
}

// PreviewBulkTags reads answer, the LLM's JSON for the photos at paths (as
// PickBulkTagPhotos picked them), and says which tags each would get, which
// are new and which can't be tags. It only reads.
func (c *Client) PreviewBulkTags(ctx context.Context, gh settings.GitHub, paths []string, answer string) (BulkTagsPreview, error) {
	parsed, perr := parseBulkTagAnswer(answer)
	if perr != nil {
		return BulkTagsPreview{}, perr
	}
	scan, perr := c.scanPhotos(ctx, gh)
	if perr != nil {
		return BulkTagsPreview{}, perr
	}
	picked, perr := pickedUpTo(scan, paths, 0)
	if perr != nil {
		return BulkTagsPreview{}, perr
	}
	photos, unknown := answeredPhotos(scan, picked, parsed.names())
	n := newGroupNamer(Tags, scan.w.groups(), c.takenNames(scan.w))
	defs := n.definitions(parsed)
	preview := BulkTagsPreview{Photos: []BulkTagPhotoPlan{}, Unknown: unknown, Others: answeredExtra(photos, len(picked))}
	for _, p := range photos {
		preview.Photos = append(preview.Photos, n.plan(p, parsed, defs))
	}
	preview.NewTags = append([]BulkTagNew{}, n.newTags()...)
	return preview, nil
}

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

// plan is the tags the answer gives p.
func (n *groupNamer) plan(p bulkPhoto, answer bulkTagAnswer, defs map[string]BulkTagNew) BulkTagPhotoPlan {
	var names []string
	for _, a := range answer.Photos {
		if sameName(a.Photo, p.name) {
			names = append(names, a.Tags...)
		}
	}
	return n.planNames(p, p.tags, names, func(id, _ string) { n.addNew(id, defs[id]) })
}

// planNames is what names, the answer's names for p, add to it, where have
// is the IDs it lists already. onFresh is told each new ID and the name it
// was made from, every time one comes up.
func (n *groupNamer) planNames(p bulkPhoto, have, names []string, onFresh func(id, name string)) BulkTagPhotoPlan {
	plan := n.Plan(have, names, onFresh)
	return BulkTagPhotoPlan{Path: p.file.path, Name: p.name, Add: plan.Add, Already: plan.Already, Skipped: plan.Skipped}
}
