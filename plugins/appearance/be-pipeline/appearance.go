package appearance

import (
	"fmt"
	"regexp"
	"slices"
	"strings"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// FileID is the ID of the one look file, appearance/site.json.
const FileID = "site"

// Kind is the plugin's kind of photo data file: one file, appearance/site.json, which Commit
// combines into APPEARANCE.json for the portfolio's build to read.
var Kind = plugin.DataKind{Key: "appearance", Name: "portfolio look", Folder: ID, AllFile: "APPEARANCE.json"}

// maxBody is the largest look the save route reads: a few short values.
const maxBody = 4 << 10

// Fonts are the fonts a look can pick, by the ID the file keeps. The portfolio part's list
// (plugins/appearance/shared/src/utils/appearance.ts) has each one's font stack.
var Fonts = []string{"manrope", "system", "serif", "rounded", "mono"}

// Radii are how round a look's corners can be, by the ID the file keeps, from square to very
// round.
var Radii = []string{"none", "small", "medium", "large"}

// hexColor is a color as the look file keeps it, such as "#1b1b1b".
var hexColor = regexp.MustCompile(`^#[0-9a-f]{6}$`)

// Colors are the three colors picked for the light or the dark side of a look; the portfolio
// works every other color out from them.
type Colors struct {
	// Background is the page's color.
	Background string `json:"background"`
	// Text is the color of the page's text.
	Text string `json:"text"`
	// Accent is the color of the main buttons and of a control's chosen choice.
	Accent string `json:"accent"`
}

// Appearance is the look file: the portfolio's font, how round its corners are, and its colors
// in light and in dark.
type Appearance struct {
	// ID is always FileID: there's one look.
	ID string `json:"id"`
	// Font is one of Fonts.
	Font string `json:"font"`
	// Radius is one of Radii.
	Radius string `json:"radius"`
	// Light is the colors while the visitor's Color theme is light.
	Light Colors `json:"light"`
	// Dark is the colors while it's dark.
	Dark Colors `json:"dark"`
}

// validColors is c with each color trimmed and lowercased, or the message naming the first of
// side's colors that isn't a hex color.
func validColors(c Colors, side string) (Colors, string) {
	out := Colors{}
	fields := []struct {
		name     string
		from, to *string
	}{
		{"background", &c.Background, &out.Background},
		{"text", &c.Text, &out.Text},
		{"accent", &c.Accent, &out.Accent},
	}
	for _, f := range fields {
		*f.to = strings.ToLower(strings.TrimSpace(*f.from))
		if !hexColor.MatchString(*f.to) {
			return out, fmt.Sprintf("Give the %s %s color as a hex color, such as #1b1b1b.", side, f.name)
		}
	}
	return out, ""
}

// valid checks a and returns it as it will be saved under id, or the message saying what's
// wrong.
func valid(a Appearance, id string) (Appearance, string) {
	out := Appearance{ID: id, Font: a.Font, Radius: a.Radius}
	if id != FileID {
		return out, fmt.Sprintf("The look's ID is %q.", FileID)
	}
	if !slices.Contains(Fonts, a.Font) {
		return out, fmt.Sprintf("Pick one of these fonts: %s.", strings.Join(Fonts, ", "))
	}
	if !slices.Contains(Radii, a.Radius) {
		return out, fmt.Sprintf("Pick one of these corner sizes: %s.", strings.Join(Radii, ", "))
	}
	var problem string
	if out.Light, problem = validColors(a.Light, "light"); problem != "" {
		return out, problem
	}
	out.Dark, problem = validColors(a.Dark, "dark")
	return out, problem
}

// entryRoutes are the plugin's routes: PUT /appearance/site saves the look and DELETE
// /appearance/site removes it, each as a change waiting for Commit.
func entryRoutes(data plugin.Data) plugin.EntryRoutes[Appearance] {
	return plugin.EntryRoutes[Appearance]{
		Data:    data,
		Kind:    Kind,
		Path:    "/" + ID,
		What:    "portfolio's look",
		MaxBody: maxBody,
		Valid:   valid,
	}
}
