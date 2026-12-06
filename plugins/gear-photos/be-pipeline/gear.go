package gearphotos

import (
	"encoding/json"
	"fmt"
	"net/url"
	"regexp"
	"strings"
	"unicode/utf8"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// Kind is the Gear Pictures plugin's kind of photo data file: one file per camera or lens,
// gear-photos/<id>.json, which Commit combines into GEARPHOTOS.json.
var Kind = plugin.DataKind{Key: "gearphotos", Name: "gear picture", Folder: ID, AllFile: "GEARPHOTOS.json"}

// The two kinds of gear a gear file can be for.
const (
	camera = "camera"
	lens   = "lens"
)

// The longest ID, name and description a gear file can have, as the host's
// other photo data files allow.
const (
	maxID          = 100
	maxName        = 200
	maxDescription = 1000
)

// idPattern is a gear file's ID: lowercase letters and numbers, with single
// dashes between words.
var idPattern = regexp.MustCompile(`^[a-z0-9]+(-[a-z0-9]+)*$`)

// Gear is a gear file: a picture and a few words for one camera or lens,
// which the Gear & settings info pane shows.
type Gear struct {
	ID string `json:"id"`
	// Kind is "camera" or "lens".
	Kind string `json:"kind"`
	// Name is the camera or lens exactly as the photo files name it, such as
	// "Fujifilm X-T5", after the camera overrides and custom lenses.
	Name string `json:"name"`
	// Image is the public URL in R2 of the picture's crop, the version shown,
	// or "" for none.
	Image string `json:"image"`
	// Original is the public URL in R2 of the picture as uploaded, which Image
	// was cropped from, or "" when there's none.
	Original string `json:"original,omitempty"`
	// Crop is the part of Original that Image shows, or nil when there's no
	// Original.
	Crop *plugin.Crop `json:"crop,omitempty"`
	// Subject is the box around the camera or lens in Original, found when it
	// was uploaded, which crops are fitted to; nil when there's no Original
	// or it was uploaded before boxes.
	Subject *plugin.Box `json:"subject,omitempty"`
	// Description is a few words about it, shown under the picture, or "".
	Description string `json:"description"`
}

// valid checks g and returns it trimmed, as it will be saved, or the message
// saying what's wrong.
func valid(g Gear) (Gear, string) {
	out := Gear{
		ID: strings.TrimSpace(g.ID), Kind: g.Kind, Name: strings.TrimSpace(g.Name),
		Image: strings.TrimSpace(g.Image), Description: strings.TrimSpace(g.Description),
		Original: strings.TrimSpace(g.Original), Crop: g.Crop, Subject: g.Subject,
	}
	switch {
	case !validID(out.ID):
		return out, fmt.Sprintf("Use a gear picture ID of up to %d lowercase letters and numbers, with single dashes between words.", maxID)
	case out.Kind != camera && out.Kind != lens:
		return out, "Gear is a camera or a lens."
	case out.Name == "" || utf8.RuneCountInString(out.Name) > maxName:
		return out, fmt.Sprintf("Name the %s, in up to %d characters.", out.Kind, maxName)
	case utf8.RuneCountInString(out.Description) > maxDescription:
		return out, fmt.Sprintf("Keep the description to %d characters.", maxDescription)
	}
	if problem := imageProblem(out); problem != "" {
		return out, problem
	}
	return out, originalProblem(out)
}

// validID reports whether id can name a gear file.
func validID(id string) bool {
	return len(id) <= maxID && idPattern.MatchString(id)
}

// imageProblem says what's wrong with g's picture: none and no description,
// or a link that isn't one.
func imageProblem(g Gear) string {
	if g.Image == "" && g.Description == "" {
		return "Add a picture or a description."
	}
	if g.Image != "" && !webLink(g.Image) {
		return "The picture's link should start with https://."
	}
	return ""
}

// originalProblem says what's wrong with g's original, if it has one: it
// needs a web link and a crop.
func originalProblem(g Gear) string {
	if g.Original == "" && g.Crop == nil {
		return ""
	}
	if !webLink(g.Original) || !validCrop(g.Crop) {
		return "An original picture needs a web link and a crop."
	}
	return ""
}

// validCrop reports whether c is there, has a size and a fill it knows.
func validCrop(c *plugin.Crop) bool {
	return c != nil && c.Width > 0 && c.Height > 0 && (c.Fill == "" || c.Fill == "white")
}

// webLink reports whether raw is an http or https link.
func webLink(raw string) bool {
	u, err := url.Parse(raw)
	return err == nil && (u.Scheme == "https" || u.Scheme == "http") && u.Host != ""
}

// clash is the saved gear file, other than g's own, for the same camera or
// lens as g, ignoring case, or nil.
func clash(g Gear, saved []json.RawMessage) *Gear {
	for _, raw := range saved {
		var o Gear
		if json.Unmarshal(raw, &o) != nil || o.ID == "" || o.ID == g.ID {
			continue
		}
		if o.Kind == g.Kind && strings.EqualFold(o.Name, g.Name) {
			return &o
		}
	}
	return nil
}
