package plugin

import (
	"slices"
	"strings"
)

// MaxGroupIDLength is the most characters an album's, tag's or genre's ID
// can have.
const MaxGroupIDLength = 100

// CleanGroupName is name, as an LLM's answer or a person wrote it, with its
// surrounding spaces, quotes and "#" taken off.
func CleanGroupName(name string) string {
	return strings.Trim(strings.TrimSpace(name), "\"'“”‘’#. ")
}

// accents turns the accented Latin letters an LLM might write into plain ones,
// as the app's groupId drops accents.
var accents = strings.NewReplacer(
	"à", "a", "á", "a", "â", "a", "ã", "a", "ä", "a", "å", "a", "ā", "a",
	"ç", "c", "è", "e", "é", "e", "ê", "e", "ë", "e", "ē", "e",
	"ì", "i", "í", "i", "î", "i", "ï", "i", "ī", "i", "ñ", "n",
	"ò", "o", "ó", "o", "ô", "o", "õ", "o", "ö", "o", "ō", "o",
	"ù", "u", "ú", "u", "û", "u", "ü", "u", "ū", "u", "ý", "y", "ÿ", "y",
)

// GroupID is name as an album's, tag's or genre's ID, in lowercase
// kebab-case, as the app's groupId makes one: accents dropped and runs of
// anything else turned into one dash, at most MaxGroupIDLength long. It's ""
// when name has no letter or number from a to z or 0 to 9.
func GroupID(name string) string {
	var b strings.Builder
	dash := false
	for _, r := range accents.Replace(strings.ToLower(name)) {
		if (r >= 'a' && r <= 'z') || (r >= '0' && r <= '9') {
			if dash && b.Len() > 0 {
				b.WriteByte('-')
			}
			b.WriteRune(r)
			dash = false
			continue
		}
		dash = true
	}
	id := b.String()
	if len(id) > MaxGroupIDLength {
		id = strings.TrimRight(id[:MaxGroupIDLength], "-")
	}
	return id
}

// GroupNames sorts the names in an LLM's answer into groups of one kind
// (tags, genres) that exist, new ones, and ones that can't be used because
// another kind's group or a plugin has the name, as pasting into a photo's
// Tags field does.
type GroupNames struct {
	// Own is the kind's groups: each one's ID and lowercase name → its ID.
	Own map[string]string
	// Taken is every other group's ID and lowercase name, and every name a
	// plugin keeps taken → why it can't be used.
	Taken map[string]string
}

// NewGroupNames is the GroupNames of own, the IDs and names of the kind's
// groups, among taken (lowercase IDs and names → why), as Data.TakenNames
// gives them. A name own has is never taken.
func NewGroupNames(own map[string]string, taken map[string]string) *GroupNames {
	n := &GroupNames{Own: map[string]string{}, Taken: map[string]string{}}
	for id, name := range own {
		n.Own[id], n.Own[strings.ToLower(strings.TrimSpace(name))] = id, id
	}
	for name, why := range taken {
		if _, mine := n.Own[name]; !mine {
			n.Taken[name] = why
		}
	}
	return n
}

// Sort says what name is: an existing group's ID, a new one's ID (fresh), or
// why it can't be one.
func (n *GroupNames) Sort(name string) (id string, fresh bool, reason string) {
	name = CleanGroupName(name)
	if id, ok := n.Own[strings.ToLower(name)]; ok {
		return id, false, ""
	}
	id = GroupID(name)
	if existing, ok := n.Own[id]; ok {
		return existing, false, ""
	}
	if id == "" {
		return "", false, "it has no letter or number from a to z or 0 to 9 to make an ID from"
	}
	if why, ok := n.Taken[strings.ToLower(name)]; ok {
		return "", false, why
	}
	if why, ok := n.Taken[id]; ok {
		return "", false, why
	}
	return id, true, ""
}

// SkippedName is a name in an answer that can't be a group, with why.
type SkippedName struct {
	Name   string `json:"name"`
	Reason string `json:"reason"`
}

// NamePlan is what an answer's names add to one photo.
type NamePlan struct {
	// Add is the IDs of the groups to add, existing and new, in the
	// answer's order.
	Add []string
	// Already is the IDs of the ones the answer names that it has.
	Already []string
	Skipped []SkippedName
}

// Plan is what names, an answer's names for one photo, add to it, where have
// is the IDs it's in already. onFresh is told each new ID and the name it
// was made from, every time one comes up.
func (n *GroupNames) Plan(have, names []string, onFresh func(id, name string)) NamePlan {
	plan := NamePlan{Add: []string{}, Already: []string{}, Skipped: []SkippedName{}}
	for _, name := range names {
		id, fresh, reason := n.Sort(name)
		switch {
		case reason != "":
			plan.Skipped = append(plan.Skipped, SkippedName{Name: CleanGroupName(name), Reason: reason})
		case slices.Contains(have, id):
			plan.Already = appendOnce(plan.Already, id)
		default:
			plan.Add = appendOnce(plan.Add, id)
		}
		if fresh {
			onFresh(id, CleanGroupName(name))
		}
	}
	return plan
}

// appendOnce is ids with id added at the end, unless it's there already.
func appendOnce(ids []string, id string) []string {
	if slices.Contains(ids, id) {
		return ids
	}
	return append(ids, id)
}

// ParentsFirst is groups, new groups to make, with each one after the new
// group it's under (parent gives its ID, "" for none) when that's one of
// them too, so each parent is made first. Groups that are each other's
// parents come last, in their order, so a check of their parent fails.
func ParentsFirst[T any](groups []T, id, parent func(T) string) []T {
	ids := map[string]bool{}
	for _, g := range groups {
		ids[id(g)] = true
	}
	out := make([]T, 0, len(groups))
	done := map[string]bool{}
	for len(out) < len(groups) {
		added := false
		for _, g := range groups {
			if p := parent(g); !done[id(g)] && (p == "" || !ids[p] || done[p]) {
				out, done[id(g)], added = append(out, g), true, true
			}
		}
		if !added {
			return append(out, slices.DeleteFunc(slices.Clone(groups), func(g T) bool { return done[id(g)] })...)
		}
	}
	return out
}
