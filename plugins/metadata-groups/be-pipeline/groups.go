package metadatagroups

import (
	"bytes"
	"encoding/json"
	"fmt"
	"regexp"
	"slices"
	"strings"
	"unicode/utf8"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// Kind is the plugin's kind of photo data file: one file per group, metadata-groups/<id>.json,
// which Commit combines into METADATAGROUPS.json. Two groups of one field can't share a name, a
// group's parent is another group of its field that isn't in it, and a group with groups in it
// can't be removed. The key stays "metainfo", as it was before the plugin.
var Kind = plugin.DataKind{
	Key: "metainfo", Name: "metadata group", Folder: ID, AllFile: "METADATAGROUPS.json",
	Clash: clash, InUse: inUse,
}

// Fields are the photo JSON fields a group can group values of, as the photo files name them.
var Fields = []string{"camera", "lens", "focalLength", "aperture", "exposure", "iso"}

// rangeFields are the fields whose values read as numbers (an exposure such as "1/250" as
// seconds), so their groups can be a range.
var rangeFields = []string{"focalLength", "aperture", "exposure", "iso"}

// The most values one group can have, the longest name, description and ID, as the host's
// albums and tags allow.
const (
	maxValues      = 500
	maxName        = 100
	maxDescription = 1000
	maxID          = 100
)

// idPattern is a group's ID: lowercase letters and numbers, with single dashes between words,
// as the host's other photo data files' IDs are.
var idPattern = regexp.MustCompile(`^[a-z0-9]+(-[a-z0-9]+)*$`)

// Group is a metadata group file: a named set of values of one photo field, such as "Wide
// angle" for focal lengths 10 to 24, or every EXIF spelling of one lens.
type Group struct {
	ID          string `json:"id"`
	Name        string `json:"name"`
	Description string `json:"description"`
	// Field is the photo field the values are of, one of Fields.
	Field string `json:"field"`
	// Parent is the ID of the group of the same field this one is in, such as a "Canon" lens
	// group for "Canon kit lenses"; "" for none.
	Parent string `json:"parent"`
	// Order is where the group goes among the groups in the same parent (or at the top level):
	// lowest first, groups with the same order by name. Files from before it was added have
	// none, which reads as 0.
	Order int `json:"order"`
	// Values are the field's values in the group, each a string or a number as the photo files
	// have it, such as 11 for a focal length or "Canon EOS 80D" for a camera.
	Values []json.RawMessage `json:"values"`
	// Range, for a focal length, aperture, exposure or ISO group, is every value from Min to
	// Max, both included, whether or not a photo has it yet, or with only one of them, every
	// value from Min up or up to Max; nil for a group of only its Values.
	Range *Range `json:"range,omitempty"`
}

// Range is a range of numbers: focal lengths in mm, apertures as f-numbers, ISO, or exposures
// in seconds (1/250 is 0.004). Either end can be left out (nil) for a range open at that end,
// such as ISO 12800 and up, but not both.
type Range struct {
	Min *float64 `json:"min,omitempty"`
	Max *float64 `json:"max,omitempty"`
}

// parse is the groups in files that can be read.
func parse(files []json.RawMessage) []Group {
	var out []Group
	for _, f := range files {
		var g Group
		if json.Unmarshal(f, &g) == nil && g.ID != "" {
			out = append(out, g)
		}
	}
	return out
}

// takenNames is the plugin's plugin.Plugin.TakenNames: every group's name, which a new album,
// tag or genre can't have.
func takenNames(files map[string][]json.RawMessage) map[string]string {
	out := map[string]string{}
	for _, g := range parse(files[Kind.Folder]) {
		if g.Name != "" {
			out[g.Name] = "a metadata group has that name"
		}
	}
	return out
}

// clash is Kind's Clash check: a group being saved can't have the name of another group of its
// field, ignoring case, and its parent must be another group of its field that isn't in it.
func clash(entry json.RawMessage, others []json.RawMessage) string {
	var g Group
	if json.Unmarshal(entry, &g) != nil {
		return ""
	}
	rest := slices.DeleteFunc(parse(others), func(o Group) bool { return o.ID == g.ID })
	for _, o := range rest {
		if o.Field == g.Field && strings.EqualFold(strings.TrimSpace(o.Name), g.Name) {
			return fmt.Sprintf("There's already a %s group named %q (%s). Pick another name.", g.Field, o.Name, o.ID)
		}
	}
	return badParent(rest, g)
}

// badParent is why g's parent can't be its parent, or "": it isn't another group of g's field
// in others, or g is already above it, which would make a loop.
func badParent(others []Group, g Group) string {
	if g.Parent == "" {
		return ""
	}
	parents := map[string]string{}
	for _, o := range others {
		if o.Field == g.Field {
			parents[o.ID] = o.Parent
		}
	}
	if _, ok := parents[g.Parent]; !ok {
		return fmt.Sprintf("There's no %s group with the ID %q to put this one in.", g.Field, g.Parent)
	}
	// Walks up from the parent; reaching g means g is above its own parent.
	for id, seen := g.Parent, 0; id != "" && seen <= len(parents); id, seen = parents[id], seen+1 {
		if id == g.ID {
			return "A group can't be in itself or in a group that's in it."
		}
	}
	return ""
}

// inUse is Kind's InUse check: a group with groups in it can't be removed.
func inUse(id string, others []json.RawMessage) string {
	for _, o := range parse(others) {
		if o.Parent == id && o.ID != id {
			return fmt.Sprintf("%q is in this group. Move it out or remove it first.", o.Name)
		}
	}
	return ""
}

// valid checks g and returns it trimmed, with its values compacted and each kept once, as it
// will be saved, or the message saying what's wrong.
func valid(g Group) (Group, string) {
	out := Group{
		ID: strings.TrimSpace(g.ID), Name: strings.TrimSpace(g.Name),
		Description: strings.TrimSpace(g.Description), Field: strings.TrimSpace(g.Field),
		Parent: strings.TrimSpace(g.Parent), Order: g.Order, Range: g.Range,
	}
	for _, check := range []func(Group) string{validID, validField, validText, validShape} {
		if problem := check(out); problem != "" {
			return out, problem
		}
	}
	values, problem := validValues(g.Values)
	out.Values = values
	return out, problem
}

// validID is why g's ID (or its parent's) isn't an ID, or "".
func validID(g Group) string {
	for _, id := range []string{g.ID, g.Parent} {
		if (id != "" || g.ID == "") && (len(id) > maxID || !idPattern.MatchString(id)) {
			return fmt.Sprintf("Use a group ID of up to %d lowercase letters and numbers, with single dashes between words.", maxID)
		}
	}
	return ""
}

// validField is why g's field isn't one a group can be of, or "".
func validField(g Group) string {
	if !slices.Contains(Fields, g.Field) {
		return fmt.Sprintf("A metadata group's field is one of %s.", strings.Join(Fields, ", "))
	}
	return ""
}

// validText is why g has no name, or its name or description is too long, or "".
func validText(g Group) string {
	switch {
	case g.Name == "":
		return "Give the group a name."
	case utf8.RuneCountInString(g.Name) > maxName:
		return fmt.Sprintf("Keep the name to %d characters.", maxName)
	case utf8.RuneCountInString(g.Description) > maxDescription:
		return fmt.Sprintf("Keep the description to %d characters.", maxDescription)
	}
	return ""
}

// validShape is why g's order is below 0, or it has a range that its field can't have, that has
// neither end or that ends before it starts, or "".
func validShape(g Group) string {
	switch {
	case g.Order < 0:
		return "A group's order is 0 or more."
	case g.Range == nil:
		return ""
	case !slices.Contains(rangeFields, g.Field):
		return "Only focal length, aperture, exposure and ISO groups can be a range."
	case g.Range.Min == nil && g.Range.Max == nil:
		return "Give the range a lowest value, a highest value, or both."
	case g.Range.Min != nil && g.Range.Max != nil && *g.Range.Min > *g.Range.Max:
		return "The range's lowest value is above its highest."
	}
	return ""
}

// validValues is values compacted, each kept once in the order given, or why not unless each is
// a string or a number.
func validValues(values []json.RawMessage) ([]json.RawMessage, string) {
	out := make([]json.RawMessage, 0, len(values))
	if len(values) > maxValues {
		return out, fmt.Sprintf("Keep a group to %d values.", maxValues)
	}
	seen := map[string]bool{}
	for _, v := range values {
		var compact bytes.Buffer
		if json.Compact(&compact, v) != nil || !isValue(compact.Bytes()) {
			return out, "Each value is a string or a number, as the photos have it."
		}
		if key := compact.String(); !seen[key] {
			seen[key] = true
			out = append(out, compact.Bytes())
		}
	}
	return out, ""
}

// isValue reports a JSON string or number.
func isValue(v []byte) bool {
	var s any
	if json.Unmarshal(v, &s) != nil {
		return false
	}
	switch s.(type) {
	case string, float64:
		return true
	}
	return false
}
