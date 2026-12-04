package graphs

import (
	"encoding/json"
	"fmt"
	"regexp"
	"slices"
	"strings"
	"unicode/utf8"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// Kind is the Graph plugin's kind of photo data file: one file per graph
// preset or preset group, graphs/<id>.json, which Commit combines into
// GRAPHS.json. A preset's group has to be a saved preset group (Clash), and
// a group with presets in it can't be removed (InUse).
var Kind = plugin.DataKind{
	Key: "graphs", Name: "graph preset", Folder: ID, AllFile: "GRAPHS.json",
	Clash: clash, InUse: inUse,
}

// The longest ID, and the longest name or description, as the host's other
// photo data files allow.
const (
	maxID   = 100
	maxText = 200
)

// idPattern is a preset's ID: lowercase letters and numbers, with single
// dashes between words, as the host's other photo data files' IDs are.
var idPattern = regexp.MustCompile(`^[a-z0-9]+(-[a-z0-9]+)*$`)

// The two kinds of graph preset file: a ready-made graph, or a group of them
// shown as one dropdown among the presets.
const (
	presetKind = "preset"
	groupKind  = "group"
)

// Preset is a graph preset file: a ready-made graph on the portfolio's
// Graph page, such as a dot graph of Aperture, or a preset group, which shows
// its presets as one dropdown among the others.
type Preset struct {
	ID string `json:"id"`
	// Kind is "preset" for a ready-made graph, or "group" for a preset group.
	Kind string `json:"kind"`
	// Name is what the Graph page shows on its button or dropdown.
	Name string `json:"name"`
	// Description is a preset's one-line caption under its name in the Graph
	// page's Presets picker, saying what it shows; left out when it has none,
	// and the picker words one from its settings. Groups leave it out.
	Description string `json:"description,omitempty"`
	// Order is where it sits among the presets and groups, lowest first; a
	// preset in a group sits among the group's presets.
	Order int `json:"order"`
	// Group is the ID of the preset group a preset is in, or "" for none.
	// Groups leave it out.
	Group string `json:"group,omitempty"`
	// Graph is what a preset sets the graph to. Groups leave it out.
	Graph *Settings `json:"graph,omitempty"`
	// Spotlight shows a preset as its own button above the Graph page's
	// Presets and Adjust Graph buttons. Groups leave it out.
	Spotlight bool `json:"spotlight,omitempty"`
}

// Settings is what a graph preset sets the Graph page's graph to, named
// as the page names them. The page's filters stay as they are.
type Settings struct {
	// Type is "bar", "line", "pie", "scatter", "heatmap" or "photos"
	// (one dot for every photo).
	Type string `json:"type"`
	// X is the stat along the x axis, or a pie's slices, such as "aperture".
	X string `json:"x"`
	// Measure is "count" for how many photos, or "percent" for their share.
	Measure string `json:"measure"`
	// Y is the stat along a scatterplot's or heatmap's y axis.
	Y string `json:"y"`
	// Split is the stat that splits each bar or line, or "" for none.
	Split string `json:"split"`
	// Stacked is whether a split bar's parts are stacked, or side by side.
	Stacked bool `json:"stacked"`
	// Sort is "group" (as on Numbers), "reverse" or "count" (most photos first).
	Sort string `json:"sort"`
	// Limit is how many of the x axis's values show; 0 for all.
	Limit int `json:"limit"`
	Ranges
}

// Ranges is how much of each axis a preset's graph shows, from the
// Graph page's Range group. Each part is left out when it's off.
type Ranges struct {
	// XFrom and XTo are the first and last x values shown, by name, such as
	// "f/2" and "f/8"; "" for the axis's own start or end.
	XFrom string `json:"xFrom,omitempty"`
	XTo   string `json:"xTo,omitempty"`
	// YFrom and YTo are a scatterplot's or heatmap's first and last y values shown, like
	// the x axis's.
	YFrom string `json:"yFrom,omitempty"`
	YTo   string `json:"yTo,omitempty"`
	// YMin and YMax are where a bar, line or dot graph's y axis starts and
	// ends, such as 0 and 50 photos; nil for its own.
	YMin *float64 `json:"yMin,omitempty"`
	YMax *float64 `json:"yMax,omitempty"`
	// MinPhotos is how many photos an x value needs to be shown; 0 for any.
	MinPhotos int `json:"minPhotos,omitempty"`
	// HideZeros leaves out values with no photos.
	HideZeros bool `json:"hideZeros,omitempty"`
	// XBucket is how many of the x axis's values each bucket puts together,
	// in the axis's own order, such as 2 for f/1.4 – f/2; 0 for none.
	XBucket int `json:"xBucket,omitempty"`
	// YBucket puts a scatterplot's or heatmap's y values together, like
	// XBucket.
	YBucket int `json:"yBucket,omitempty"`
	// XWidth is how wide each of the x axis's even ranges is, for a camera
	// setting, in its steps, such as 1 stop or 25 mm; 0 for none. Set, it
	// takes the place of XBucket.
	XWidth int `json:"xWidth,omitempty"`
	// YWidth puts a scatterplot's or heatmap's y camera setting in even
	// ranges, like XWidth.
	YWidth int `json:"yWidth,omitempty"`
}

// The values a preset's graph can take for each of its choices.
var (
	graphTypes    = []string{"bar", "line", "pie", "scatter", "heatmap", "photos"}
	graphMeasures = []string{"count", "percent"}
	graphSorts    = []string{"group", "reverse", "count"}
)

// valid checks p and returns it trimmed, as it will be saved, or the message
// saying what's wrong.
func valid(p Preset) (Preset, string) {
	p.ID, p.Name, p.Group = strings.TrimSpace(p.ID), strings.TrimSpace(p.Name), strings.TrimSpace(p.Group)
	p.Description = strings.TrimSpace(p.Description)
	if len(p.ID) > maxID || !idPattern.MatchString(p.ID) {
		return p, fmt.Sprintf("Use a graph preset ID of up to %d lowercase letters and numbers, with single dashes between words.", maxID)
	}
	if p.Name == "" {
		return p, "Give it a name."
	}
	if utf8.RuneCountInString(p.Name) > maxText {
		return p, fmt.Sprintf("Keep the name to %d characters.", maxText)
	}
	if utf8.RuneCountInString(p.Description) > maxText {
		return p, fmt.Sprintf("Keep the description to %d characters.", maxText)
	}
	switch p.Kind {
	case groupKind:
		p.Group, p.Graph, p.Spotlight, p.Description = "", nil, false, ""
		return p, ""
	case presetKind:
		return p, validGraph(p)
	}
	return p, `Make it a "preset" or a "group".`
}

// validGraph is what's wrong with a preset that has no graph, is its own
// group, or picks a choice the Graph page doesn't have, or "" when nothing
// is.
func validGraph(p Preset) string {
	if p.Group == p.ID {
		return "A preset can't be its own group."
	}
	if p.Graph == nil || strings.TrimSpace(p.Graph.X) == "" {
		return "Pick what goes along the graph's x axis."
	}
	g := p.Graph
	if !slices.Contains(graphTypes, g.Type) || !slices.Contains(graphMeasures, g.Measure) || !slices.Contains(graphSorts, g.Sort) {
		return "Pick a graph type, what it measures and an order the Graph page has."
	}
	if g.Limit < 0 {
		return "Show all of the x axis's values, or a number of them above 0."
	}
	return validRanges(g.Ranges)
}

// validRanges is what's wrong when the y axis starts above where it ends, an
// x value needs fewer than no photos, or a bucket holds fewer than no values,
// or "" when nothing is.
func validRanges(r Ranges) string {
	switch {
	case r.YMin != nil && r.YMax != nil && *r.YMin > *r.YMax:
		return "The y axis starts above where it ends."
	case r.MinPhotos < 0:
		return "An x value can't need fewer than 0 photos."
	case r.XBucket < 0 || r.YBucket < 0:
		return "Put each value on its own, or 2 or more in a bucket."
	case r.XWidth < 0 || r.YWidth < 0:
		return "An even range can't be less than 0 wide."
	}
	return ""
}

// parse is the presets and groups in files that can be read.
func parse(files []json.RawMessage) []Preset {
	var out []Preset
	for _, raw := range files {
		var p Preset
		if json.Unmarshal(raw, &p) == nil && p.ID != "" {
			out = append(out, p)
		}
	}
	return out
}

// clash says why the preset being saved can't be, against the other presets
// and groups: it's in a group that isn't a saved preset group, or it's a
// group with presets in it being made a preset. It's "" when it can be.
func clash(entry json.RawMessage, others []json.RawMessage) string {
	var preset Preset
	if json.Unmarshal(entry, &preset) != nil || preset.Kind == groupKind {
		return ""
	}
	all := parse(others)
	if message := inUse(preset.ID, others); message != "" {
		return message
	}
	if preset.Group == "" || slices.ContainsFunc(all, func(o Preset) bool {
		return o.ID == preset.Group && o.Kind == groupKind
	}) {
		return ""
	}
	return fmt.Sprintf("There's no preset group with the ID %q. Save the group first.", preset.Group)
}

// inUse says why the group id can't be removed, or made a preset: a preset in
// others is still in it. It's "" when none is.
func inUse(id string, others []json.RawMessage) string {
	for _, o := range parse(others) {
		if o.Group == id {
			return fmt.Sprintf("%q is still in this group. Move its presets out of it, or remove them, first.", o.Name)
		}
	}
	return ""
}
