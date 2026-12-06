package captions

import (
	"fmt"
	"regexp"
	"strings"
	"unicode/utf8"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// Kind is the plugin's kind of photo data file: one file per caption template,
// captions/<id>.json, which Commit combines into CAPTIONS.json. Two templates can't share a
// name, ignoring case.
var Kind = plugin.DataKind{Key: "captions", Name: "caption template", Folder: ID, AllFile: "CAPTIONS.json", Clash: plugin.NameClash("caption template")}

// The longest template, ID and short text (a name, a platform, a place name form's line or
// exception, a value that never breaks) a caption template can have. A template is comfortably
// over Instagram's 2,200 character captions.
const (
	maxTemplate = 5000
	maxID       = 100
	maxText     = 200
)

// templateID is a template's ID: lowercase letters and numbers, with single dashes between
// words, made from its name when it's first saved.
var templateID = regexp.MustCompile(`^[a-z0-9]+(-[a-z0-9]+)*$`)

// Template is a caption template file: the text of a social media post's or Photo Book
// caption with placeholders, such as "{title} · {city}", which the Photo page's Generate and
// the Photo Book fill in from the photo's data.
type Template struct {
	ID string `json:"id"`
	// Name is how the Photo page lists the template, such as "Instagram".
	Name string `json:"name"`
	// Platform is the social media site the template is for, such as "instagram", which a
	// post on that site starts with; "" for any.
	Platform string `json:"platform"`
	// Template is the caption's text, with each placeholder a photo field in braces, such as
	// {camera}.
	Template string `json:"template"`
	// Places is the template's place name builder: forms for the place name, of which
	// {from_places_form} is the first that fits the photo. Left out while there are none.
	Places []PlaceForm `json:"places,omitempty"`
	// PlaceReplacements are the place name builder's exceptions: text in the place name it
	// makes that's written another way, such as "USA" for "United States of America". Left
	// out while there are none.
	PlaceReplacements []PlaceReplacement `json:"placeReplacements,omitempty"`
	// NoBreak is the values that never break across lines in a caption, such as "San
	// Francisco". Left out while there are none.
	NoBreak []string `json:"noBreak,omitempty"`
	// StateAbbreviations writes each US state in its standard abbreviation, such as CA for
	// California. Left out while off.
	StateAbbreviations bool `json:"stateAbbreviations,omitempty"`
}

// tooLong reports whether s is longer than a short text of a template can be.
func tooLong(s string) bool {
	return utf8.RuneCountInString(s) > maxText
}

// valid is t, saved with the ID id, as it will be saved, its name and platform trimmed and its
// text without trailing space, or a sentence saying why it can't be.
func valid(t Template, id string) (Template, string) {
	out := Template{
		ID: strings.TrimSpace(id), Name: strings.TrimSpace(t.Name), Platform: strings.TrimSpace(t.Platform),
		Template: strings.TrimRight(t.Template, " \t\r\n"), StateAbbreviations: t.StateAbbreviations,
	}
	switch {
	case len(out.ID) > maxID || !templateID.MatchString(out.ID):
		return out, fmt.Sprintf("Use a caption template ID of up to %d lowercase letters and numbers, with single dashes between words.", maxID)
	case out.Name == "" || strings.TrimSpace(out.Template) == "":
		return out, "Give the caption template a name and some text."
	case tooLong(out.Name) || tooLong(out.Platform):
		return out, fmt.Sprintf("Keep the name and the platform to %d characters each.", maxText)
	case utf8.RuneCountInString(out.Template) > maxTemplate:
		return out, fmt.Sprintf("Keep the template to %d characters.", maxTemplate)
	}
	var problem string
	if out.Places, problem = validPlaceForms(t.Places); problem != "" {
		return out, problem
	}
	if out.PlaceReplacements, problem = validPlaceReplacements(t.PlaceReplacements); problem != "" {
		return out, problem
	}
	out.NoBreak, problem = validNoBreak(t.NoBreak)
	return out, problem
}
