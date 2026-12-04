package printing

import (
	"fmt"
	"math"
	"net/http"
	"strings"
	"unicode/utf8"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// maxBody is the largest request body the routes read.
const maxBody = 64 << 10

// maxPresets is the most print sizes the list keeps.
const maxPresets = 50

// maxLabel is the longest name a print size may have, in characters.
const maxLabel = 60

// maxLength is the longest side a print size may have: 1,000 inches or
// centimeters, far past any printer.
const maxLength = 1000

// Preset is one print size in the Printing pages' size picker, such as
// "8 × 10 in" or "A4".
type Preset struct {
	// Label is its name in the size picker.
	Label string `json:"label"`
	// Width and Height are the paper's sides, in Unit.
	Width  float64 `json:"width"`
	Height float64 `json:"height"`
	// Unit is "in" or "cm".
	Unit string `json:"unit"`
}

// saved is the plugin's settings as kept in the settings file.
type saved struct {
	// Presets is the size picker's list, or nil while it's never been
	// changed and the page's own list is used.
	Presets []Preset `json:"presets,omitempty"`
}

// presetsBody is the answer of GET /printing/presets and the body of PUT
// /printing/presets. A nil Presets means the page's own list; PUT with none
// puts that back.
type presetsBody struct {
	Presets []Preset `json:"presets"`
}

// server answers the plugin's routes.
type server struct {
	settings plugin.SettingsStore
}

// addRoutes adds every route of the plugin to r.
func (s *server) addRoutes(r *plugin.Router) {
	r.HandleFunc("GET /printing/presets", s.handlePresets)
	r.HandleFunc("PUT /printing/presets", s.handleSavePresets)
}

// handlePresets answers the saved print sizes, or none when the page's own
// list is in use.
func (s *server) handlePresets(w http.ResponseWriter, _ *http.Request) {
	var cur saved
	if err := s.settings.Read(&cur); err != nil {
		plugin.WriteError(w, http.StatusInternalServerError, "Couldn't read the print sizes. Check that the backend can read its settings folder.")
		return
	}
	plugin.WriteJSON(w, http.StatusOK, presetsBody(cur))
}

// handleSavePresets replaces the print sizes with the body's, after checking
// each, or goes back to the page's own list when the body has none.
func (s *server) handleSavePresets(w http.ResponseWriter, r *http.Request) {
	var body presetsBody
	if !plugin.ReadJSON(w, r, &body, maxBody) {
		return
	}
	presets, msg := cleanPresets(body.Presets)
	if msg != "" {
		plugin.WriteError(w, http.StatusBadRequest, msg)
		return
	}
	var cur saved
	err := s.settings.Update(&cur, func() bool {
		cur.Presets = presets
		return true
	})
	if err != nil {
		plugin.WriteError(w, http.StatusInternalServerError, "Couldn't save the print sizes. Check that the backend can write to its settings folder.")
		return
	}
	plugin.WriteJSON(w, http.StatusOK, presetsBody(cur))
}

// cleanPresets trims each print size's name and checks the list, answering
// a message saying what's wrong when it can't be saved. An empty list comes
// back nil, for the page's own list.
func cleanPresets(in []Preset) ([]Preset, string) {
	if len(in) == 0 {
		return nil, ""
	}
	if len(in) > maxPresets {
		return nil, fmt.Sprintf("Keep at most %d print sizes.", maxPresets)
	}
	out := make([]Preset, 0, len(in))
	seen := map[string]bool{}
	for i, p := range in {
		p.Label = strings.TrimSpace(p.Label)
		if msg := presetProblem(p, i+1); msg != "" {
			return nil, msg
		}
		if seen[p.Label] {
			return nil, fmt.Sprintf("Two print sizes are called %q; give each its own name.", p.Label)
		}
		seen[p.Label] = true
		out = append(out, p)
	}
	return out, ""
}

// presetProblem says what's wrong with the nth print size, or "" when it's
// fine.
func presetProblem(p Preset, n int) string {
	switch {
	case p.Label == "":
		return fmt.Sprintf("Print size %d needs a name.", n)
	case utf8.RuneCountInString(p.Label) > maxLabel:
		return fmt.Sprintf("%q is too long a name; keep it under %d characters.", p.Label, maxLabel)
	case p.Unit != "in" && p.Unit != "cm":
		return fmt.Sprintf("%q needs a unit of in or cm.", p.Label)
	case !validLength(p.Width) || !validLength(p.Height):
		return fmt.Sprintf("%q needs a width and height above 0 and up to %d.", p.Label, maxLength)
	}
	return ""
}

// validLength is whether a side of the paper is a usable length.
func validLength(v float64) bool {
	return v > 0 && v <= maxLength && !math.IsNaN(v) && !math.IsInf(v, 0)
}
