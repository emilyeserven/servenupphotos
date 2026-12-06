package smartalbums

import (
	"encoding/json"
	"fmt"
	"maps"
	"regexp"
	"slices"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// Kind is the Smart Albums plugin's kind of photo data file: one file per Smart Album,
// smart-albums/<album ID>.json, which Commit combines into SMARTALBUMS.json.
var Kind = plugin.DataKind{
	Key: "smartalbums", Name: "Smart Album", Folder: ID, AllFile: "SMARTALBUMS.json",
}

// The most a Smart Album's rules can hold.
const (
	maxRuleValues    = 200
	maxRuleTextChars = 200
	maxID            = 100
)

// albumID is an album's ID, as the host names album files: lowercase letters and numbers, with
// single dashes between words.
var albumID = regexp.MustCompile(`^[a-z0-9]+(-[a-z0-9]+)*$`)

// ruleKeys are the filters a Smart Album's rules can set, named as the portfolio's URL names
// them: the Grid's places, album, tag, genre and chosen photos; its camera, lens, setting, time of
// day and orientation filters; its colors; and the Trip (once a timeline label) and the first and
// last days.
var ruleKeys = []string{
	"country", "state", "city", "place", "album", "tag", "genre", "ids",
	"camera", "lens", "cameraGroup", "lensGroup", "iso", "exposure", "focalLength", "aperture", "time", "orientation",
	"color", "match", "min", "vivid", "measure",
	"label", "from", "to",
}

// SmartAlbum is one Smart Album's file: the album's ID, which is also the file's name, and the
// rules that pick its photos, by the names the portfolio's URL gives them, such as
// {"tag": "night", "orientation": "vertical"}.
type SmartAlbum struct {
	ID    string                     `json:"id"`
	Rules map[string]json.RawMessage `json:"rules"`
}

// valid is the file to save for the album with the ID from body, or why it can't be saved: the ID
// isn't an album's, there are no rules, a rule isn't one of ruleKeys, or its value isn't text, a
// number or a list of them.
func valid(body SmartAlbum, id string) (SmartAlbum, string) {
	if len(id) > maxID || !albumID.MatchString(id) {
		return SmartAlbum{}, fmt.Sprintf("%q isn't an album's ID.", id)
	}
	if len(body.Rules) == 0 {
		return SmartAlbum{}, "Set at least one rule. To make it an album of chosen photos again, remove its rules."
	}
	for _, key := range slices.Sorted(maps.Keys(body.Rules)) {
		if !slices.Contains(ruleKeys, key) {
			return SmartAlbum{}, fmt.Sprintf("%q isn't a filter a Smart Album can use.", key)
		}
		if !validRuleValue(body.Rules[key]) {
			return SmartAlbum{}, fmt.Sprintf("The %q filter's value isn't text, a number or a list of them.", key)
		}
	}
	return SmartAlbum{ID: id, Rules: body.Rules}, ""
}

// validRuleValue reports whether raw is a rule's value: non-empty text of up to 200 characters, a
// number, or a non-empty list of up to 200 of them.
func validRuleValue(raw json.RawMessage) bool {
	var list []json.RawMessage
	if json.Unmarshal(raw, &list) == nil {
		return len(list) > 0 && len(list) <= maxRuleValues && !slices.ContainsFunc(list, func(item json.RawMessage) bool {
			return !validRuleScalar(item)
		})
	}
	return validRuleScalar(raw)
}

// validRuleScalar reports whether raw is non-empty text of up to 200 characters, or a number.
func validRuleScalar(raw json.RawMessage) bool {
	var text string
	if json.Unmarshal(raw, &text) == nil {
		return text != "" && len([]rune(text)) <= maxRuleTextChars
	}
	var number float64
	return json.Unmarshal(raw, &number) == nil
}
