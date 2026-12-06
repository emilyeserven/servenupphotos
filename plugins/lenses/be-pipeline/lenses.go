package lenses

import (
	"encoding/json"
	"fmt"
	"regexp"
	"strings"
	"unicode/utf8"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// Kind is the plugin's kind of photo data file: one file per custom lens, lenses/<id>.json,
// which Commit combines into LENSES.json. Two lenses can't share a name, ignoring case.
var Kind = plugin.DataKind{Key: "lenses", Name: "custom lens", Folder: ID, AllFile: "LENSES.json", Clash: clash}

// photoField is the photo key that holds the ID of the custom lens picked for the photo on the
// Photo page, or null.
const photoField = "customLens"

// PhotosKind is each photo's custom lens, one file per photo named by its ID, such as
// lenses-photos/281.json: { "id": 281, "customLens": "ttartisan-50" }. The host gives every photo
// it answers with its "customLens" from here (null without a file), and saves a page's change to
// it here (plugin.DataKind.PhotoValue). A photo with no custom lens has no file.
var PhotosKind = plugin.PhotoValueKind("lensesphotos", "photo's custom lens", ID+"-photos", "LENSESPHOTOS.json", photoField)

// The longest name, description and ID a lens can have, as the host's other photo data files
// allow.
const (
	maxName        = 200
	maxDescription = 1000
	maxID          = 100
)

// lensID is a lens's ID: lowercase letters and numbers, with single dashes between words, made
// from its name when it's first saved.
var lensID = regexp.MustCompile(`^[a-z0-9]+(-[a-z0-9]+)*$`)

// CustomLens is a custom lens file: a lens EXIF doesn't name well, such as a manual lens, which
// a photo can be given on the Photo page.
type CustomLens struct {
	ID string `json:"id"`
	// Name is what a photo given the lens has as its lens.
	Name        string `json:"name"`
	Description string `json:"description"`
	// FocalLength, in mm, is written over a photo's focal length; nil keeps the photo's own.
	FocalLength *float64 `json:"focalLength"`
	// Aperture, an f-number, is written over a photo's aperture; nil keeps the photo's own,
	// unless ManualAperture is set.
	Aperture *float64 `json:"aperture"`
	// ManualAperture marks the photos given the lens as taken at an aperture no one recorded,
	// as manual lenses usually are: their aperture becomes null and their manualAperture true.
	ManualAperture bool `json:"manualAperture"`
}

// parse is the custom lenses in files that can be read.
func parse(files []json.RawMessage) []CustomLens {
	return plugin.ParseEntries(files, func(l CustomLens) bool { return l.ID != "" })
}

// valid is l trimmed, as it will be saved, or a sentence saying why it can't be.
func valid(l CustomLens) (CustomLens, string) {
	out := CustomLens{
		ID: strings.TrimSpace(l.ID), Name: strings.TrimSpace(l.Name), Description: strings.TrimSpace(l.Description),
		FocalLength: l.FocalLength, Aperture: l.Aperture, ManualAperture: l.ManualAperture,
	}
	if out.ManualAperture {
		out.Aperture = nil
	}
	switch {
	case len(out.ID) > maxID || !lensID.MatchString(out.ID):
		return out, fmt.Sprintf("Use a custom lens ID of up to %d lowercase letters and numbers, with single dashes between words.", maxID)
	case out.Name == "":
		return out, "Give the lens a name."
	case utf8.RuneCountInString(out.Name) > maxName || utf8.RuneCountInString(out.Description) > maxDescription:
		return out, fmt.Sprintf("Keep the name to %d characters and the description to %d.", maxName, maxDescription)
	case notPositive(out.FocalLength) || notPositive(out.Aperture):
		return out, "The focal length and aperture are numbers above 0, or empty."
	}
	return out, ""
}

// notPositive reports a number that's 0 or less.
func notPositive(n *float64) bool {
	return n != nil && *n <= 0
}

// clash is Kind's Clash check: a lens being saved can't have another lens's name, ignoring case.
func clash(entry json.RawMessage, others []json.RawMessage) string {
	var l CustomLens
	if json.Unmarshal(entry, &l) != nil {
		return ""
	}
	for _, o := range parse(others) {
		if o.ID != l.ID && strings.EqualFold(strings.TrimSpace(o.Name), l.Name) {
			return fmt.Sprintf("There's already a custom lens named %q (%s). Pick another name.", o.Name, o.ID)
		}
	}
	return ""
}

// fieldRules is the plugin's plugin.Plugin.FieldRules: a photo whose customLens names one of
// the lenses gets the lens's fields (see fields). Camera Overrides' rules come before these, in
// plugin ID order, so a photo's lens wins over an override of the same field.
func fieldRules(files map[string][]json.RawMessage) func(exif, photo map[string]json.RawMessage) map[string]json.RawMessage {
	byID := map[string]CustomLens{}
	for _, l := range parse(files[Kind.Folder]) {
		byID[l.ID] = l
	}
	if len(byID) == 0 {
		return nil
	}
	return func(_, photo map[string]json.RawMessage) map[string]json.RawMessage {
		var id string
		if json.Unmarshal(photo[photoField], &id) != nil {
			return nil
		}
		if l, ok := byID[id]; ok {
			return l.fields()
		}
		return nil
	}
}

// fields are the photo fields l writes: its name as the lens, and its focal length and aperture
// when it has them.
func (l CustomLens) fields() map[string]json.RawMessage {
	out := map[string]json.RawMessage{}
	out["lens"], _ = json.Marshal(l.Name)
	if l.FocalLength != nil {
		out["focalLength"], _ = json.Marshal(*l.FocalLength)
	}
	switch {
	case l.ManualAperture:
		out["aperture"], out["manualAperture"] = json.RawMessage("null"), json.RawMessage("true")
	case l.Aperture != nil:
		out["aperture"], _ = json.Marshal(*l.Aperture)
		out["manualAperture"] = json.RawMessage("false")
	}
	return out
}
