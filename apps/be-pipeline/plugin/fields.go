package plugin

import (
	"bytes"
	"encoding/json"
	"fmt"
	"slices"
	"strings"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/exif"
)

// ExifFields are the photo JSON fields read from EXIF that a plugin's
// FieldRules can write over, such as a camera's full name: the ones Sanitize
// reads, except the photo's size, and manualAperture. A photo keeps the EXIF
// value of each one a rule changed in its exifOriginals.
var ExifFields = []string{
	"camera", "lens", "aperture", "manualAperture", "exposure", "iso", "focalLength", "gpsPosition", "createDate",
	"country", "state", "city",
}

// FieldRules works out the photo fields a plugin writes over a photo's EXIF
// values, such as "Fujifilm X-T5" for the camera "X-T5". It's given the
// plugin's own data files (its DataKinds), by folder, as the next Commit will
// have them, and returns the rules those files make: a function from a
// photo's EXIF values (each of ExifFields, as compact JSON, null when the
// photo has none) and its file's top-level fields, for a rule that goes by
// something picked for the photo (such as Custom Lenses' customLens), to the
// fields to write over them, nil for none.
//
// > Frontend analogy: it's like a selector factory. The host calls it with
// the plugin's slice of the store once, then calls the selector it returns
// for each photo.
type FieldRules func(files map[string][]json.RawMessage) func(exif, photo map[string]json.RawMessage) map[string]json.RawMessage

// ExifValue is value compacted, or a sentence saying what's wrong unless
// field is one of ExifFields and value is of the type the photo files give
// it: text for the camera, lens, exposure, GPS position, date and places,
// numbers for the focal length, aperture and ISO (ISO a whole number), true
// or false for the manual aperture, or null.
func ExifValue(field string, value json.RawMessage) (json.RawMessage, string) {
	if !slices.Contains(ExifFields, field) {
		return nil, fmt.Sprintf("An override sets one of %s.", strings.Join(ExifFields, ", "))
	}
	v := CompactOrNull(value)
	var s exif.Sanitized
	if json.Unmarshal(fmt.Appendf(nil, `{%q:%s}`, field, v), &s) != nil {
		return nil, fmt.Sprintf("%s %s isn't the kind of value the photo files have for it.", field, v)
	}
	return v, ""
}

// CompactOrNull is v compacted, or null when it's missing or not JSON.
func CompactOrNull(v json.RawMessage) json.RawMessage {
	var out bytes.Buffer
	if len(v) == 0 || json.Compact(&out, v) != nil {
		return json.RawMessage("null")
	}
	return out.Bytes()
}

// SameJSON reports whether a and b are the same JSON value, as written once
// compacted, a missing one being null.
func SameJSON(a, b json.RawMessage) bool {
	return bytes.Equal(CompactOrNull(a), CompactOrNull(b))
}
