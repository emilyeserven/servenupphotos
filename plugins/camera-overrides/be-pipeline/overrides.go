package cameraoverrides

import (
	"encoding/json"
	"fmt"
	"maps"
	"regexp"
	"strings"
	"unicode/utf8"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// CameraKind is the plugin's kind of photo data file for cameras: one file per camera,
// camera-overrides/<id>.json, which Commit combines into CAMERAOVERRIDES.json. Only one override
// can be for a camera.
var CameraKind = plugin.DataKind{
	Key: "cameras", Name: "camera override", Folder: ID, AllFile: "CAMERAOVERRIDES.json",
	Clash: clashOn("camera"),
}

// LensKind is the plugin's kind of photo data file for lenses: one file per lens,
// camera-overrides-lenses/<id>.json, which Commit combines into CAMERAOVERRIDESLENSES.json.
// Only one override can be for a lens.
var LensKind = plugin.DataKind{
	Key: "lensoverrides", Name: "lens override", Folder: ID + "-lenses", AllFile: "CAMERAOVERRIDESLENSES.json",
	Clash: clashOn("lens"),
}

// The most rules one override can have, the longest camera or lens name, and the longest ID, as
// the host's other photo data files allow.
const (
	maxRules = 200
	maxName  = 200
	maxID    = 100
)

// idPattern is an override's ID: lowercase letters and numbers, with single dashes between
// words, as the host's other photo data files' IDs are.
var idPattern = regexp.MustCompile(`^[a-z0-9]+(-[a-z0-9]+)*$`)

// Override is a camera or lens override file: what to write instead of the EXIF values of the
// photos taken with one camera, such as "Fujifilm X-T5" for the camera "X-T5", or with one lens,
// whatever the camera, such as "Fujinon XF 23mm F1.4 R" for the lens "XF23mmF1.4 R". A camera
// override has Camera, a lens override Lens.
type Override struct {
	ID string `json:"id"`
	// Camera is the camera as its photos' EXIF names it, such as "X-T5", in a camera override.
	Camera string `json:"camera,omitempty"`
	// Lens is the lens as its photos' EXIF names it, such as "XF23mmF1.4 R", in a lens override.
	Lens string `json:"lens,omitempty"`
	// Rules are applied in order, so a later rule's value for a field wins.
	Rules []Rule `json:"rules"`
}

// Rule sets fields of the photos taken with a camera (or lens), all of them or only those whose
// EXIF has one value, such as one lens.
type Rule struct {
	// When limits the rule to photos whose EXIF has Field set to Value; nil for every photo
	// taken with the camera (or lens).
	When *Condition `json:"when"`
	// Set are the fields the rule writes, by field, such as
	// {"lens": "7Artisans 12mm f/2.8", "aperture": 2.8}.
	Set map[string]json.RawMessage `json:"set"`
}

// Condition is one field's EXIF value, such as the lens "21.0 mm".
type Condition struct {
	Field string          `json:"field"`
	Value json.RawMessage `json:"value"`
}

// subject is the field an override is for, "camera" or "lens", and its value in o.
func (o Override) subject(field string) string {
	if field == "lens" {
		return o.Lens
	}
	return o.Camera
}

// clashOn is a Clash check refusing an override for a camera (or lens, by field) that another
// override is already for.
func clashOn(field string) func(json.RawMessage, []json.RawMessage) string {
	return func(entry json.RawMessage, others []json.RawMessage) string {
		var o Override
		if json.Unmarshal(entry, &o) != nil {
			return ""
		}
		for _, other := range parse(others, field) {
			if other.ID != o.ID && other.subject(field) == o.subject(field) {
				return fmt.Sprintf("There's already an override for the %s %q (%s). Edit that one.", field, other.subject(field), other.ID)
			}
		}
		return ""
	}
}

// parse is the overrides in files that can be read and are for a camera (or lens, by field).
func parse(files []json.RawMessage, field string) []Override {
	var out []Override
	for _, f := range files {
		var o Override
		if json.Unmarshal(f, &o) == nil && o.subject(field) != "" {
			out = append(out, o)
		}
	}
	return out
}

// fieldRules is the plugin's plugin.FieldRules: a photo gets its lens's override first and then
// its camera's, so where both set a field the camera's rule wins, since its rules are the more
// specific ones. Both are matched against the photo's EXIF values.
func fieldRules(files map[string][]json.RawMessage) func(exif, photo map[string]json.RawMessage) map[string]json.RawMessage {
	cameras, lenses := parse(files[CameraKind.Folder], "camera"), parse(files[LensKind.Folder], "lens")
	if len(cameras) == 0 && len(lenses) == 0 {
		return nil
	}
	return func(exif, _ map[string]json.RawMessage) map[string]json.RawMessage {
		out := map[string]json.RawMessage{}
		for _, o := range []*Override{overrideFor(lenses, "lens", exif), overrideFor(cameras, "camera", exif)} {
			if o != nil {
				applyRules(out, o.Rules, exif)
			}
		}
		return out
	}
}

// applyRules copies into out the fields each of rules sets that applies to a photo with the EXIF
// values exif, in order.
func applyRules(out map[string]json.RawMessage, rules []Rule, exif map[string]json.RawMessage) {
	for _, rule := range rules {
		if rule.When == nil || plugin.SameJSON(exif[rule.When.Field], rule.When.Value) {
			maps.Copy(out, rule.Set)
		}
	}
}

// overrideFor is the override in overrides for the photo's EXIF camera (or lens, by field), or
// nil when there's none.
func overrideFor(overrides []Override, field string, exif map[string]json.RawMessage) *Override {
	var name string
	if json.Unmarshal(exif[field], &name) != nil || name == "" {
		return nil
	}
	for i := range overrides {
		if overrides[i].subject(field) == name {
			return &overrides[i]
		}
	}
	return nil
}

// valid checks o, an override for a camera (or lens, by field), and returns it trimmed, with its
// values compacted, as it will be saved, or the message saying what's wrong.
func valid(o Override, field string) (Override, string) {
	out := Override{ID: strings.TrimSpace(o.ID), Rules: []Rule{}}
	name := strings.TrimSpace(o.subject(field))
	if field == "lens" {
		out.Lens = name
	} else {
		out.Camera = name
	}
	if len(out.ID) > maxID || !idPattern.MatchString(out.ID) {
		return out, fmt.Sprintf("Use an override ID of up to %d lowercase letters and numbers, with single dashes between words.", maxID)
	}
	if name == "" {
		return out, fmt.Sprintf("Say which %s the override is for, as its EXIF names it.", field)
	}
	if utf8.RuneCountInString(name) > maxName {
		return out, fmt.Sprintf("Keep the %s to %d characters.", field, maxName)
	}
	if len(o.Rules) > maxRules {
		return out, fmt.Sprintf("Keep an override to %d rules.", maxRules)
	}
	for i, rule := range o.Rules {
		r, problem := validRule(rule)
		if problem != "" {
			return out, fmt.Sprintf("Rule %d: %s", i+1, problem)
		}
		out.Rules = append(out.Rules, r)
	}
	return out, ""
}

// validRule checks r and returns it with its values compacted, or the message saying what's
// wrong.
func validRule(r Rule) (Rule, string) {
	out := Rule{Set: map[string]json.RawMessage{}}
	if len(r.Set) == 0 {
		return out, "Give the rule at least one field to set."
	}
	for field, value := range r.Set {
		v, problem := plugin.ExifValue(field, value)
		if problem != "" {
			return out, problem
		}
		out.Set[field] = v
	}
	if r.When == nil {
		return out, ""
	}
	v, problem := plugin.ExifValue(r.When.Field, r.When.Value)
	out.When = &Condition{Field: r.When.Field, Value: v}
	return out, problem
}
