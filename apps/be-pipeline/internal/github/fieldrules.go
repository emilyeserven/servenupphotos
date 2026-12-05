package github

import (
	"encoding/json"
	"maps"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/exif"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// exifOriginalsField is the photo JSON field that keeps the EXIF values of
// the fields a plugin's field rules (such as Camera Overrides') or the photo's
// custom lens changed.
const exifOriginalsField = "exifOriginals"

// PluginOn reports whether a plugin is switched on right now.
type PluginOn func(p plugin.Plugin) bool

// FieldRules are every plugin's field rules (plugin.Plugin.FieldRules) as one
// set, which a photo's fields are worked out with.
type FieldRules struct {
	// rules are each switched-on plugin's rules, in plugin ID order, so a
	// later plugin's value for a field wins.
	rules []func(exif map[string]json.RawMessage) map[string]json.RawMessage
	// frozen is set while a plugin with field rules is off: the fields
	// rules already changed in a saved photo then keep their value instead of
	// going back to their EXIF value.
	frozen bool
	// files is how many data files the switched-on plugins' rules come from.
	files int
}

// readFieldRules is the field rules of every registered plugin that has
// them, from its data files in w, leaving out the ones on says are off.
func readFieldRules(w *workspace, on PluginOn) FieldRules {
	var out FieldRules
	for _, p := range plugin.All() {
		if p.FieldRules == nil {
			continue
		}
		if on == nil || !on(p) {
			out.frozen = true
			continue
		}
		files, n := pluginFiles(w, p)
		out.files += n
		if rules := p.FieldRules(files); rules != nil {
			out.rules = append(out.rules, rules)
		}
	}
	return out
}

// pluginFiles is every readable file of p's data kinds in w, by folder, and
// how many there are.
func pluginFiles(w *workspace, p plugin.Plugin) (map[string][]json.RawMessage, int) {
	files, n := map[string][]json.RawMessage{}, 0
	for _, k := range p.DataKinds {
		for _, e := range w.entries(PluginEntryKind(k)) {
			if e.Error == "" {
				files[k.Folder] = append(files[k.Folder], e.Data)
				n++
			}
		}
	}
	return files, n
}

// ApplyFieldRules is s with the field rules made over its EXIF values, as a
// new photo's JSON gets them, and the values they replaced kept in
// ExifOriginals.
func ApplyFieldRules(rules FieldRules, s exif.Sanitized) exif.Sanitized {
	raw, err := json.Marshal(s)
	if err != nil {
		return s
	}
	var fields map[string]json.RawMessage
	if json.Unmarshal(raw, &fields) != nil {
		return s
	}
	maps.Copy(fields, overriddenFields(rules, nil, fields))
	raw, _ = json.Marshal(fields)
	var out exif.Sanitized
	if json.Unmarshal(raw, &out) != nil {
		return s
	}
	return out
}

// overriddenFields is every plugin.ExifFields value of a photo with the
// fields, top-level JSON values as its file has them, once the field rules
// are made over its EXIF values, then its custom lens's (see lensFields), and
// its exifOriginalsField. The EXIF values are the fields' own, or the ones
// exifOriginalsField kept when a rule changed them, so applying the rules
// again starts from EXIF, and a field no rule sets any more goes back to its
// EXIF value, unless the rules are frozen, when it keeps the value it has.
func overriddenFields(rules FieldRules, lenses []CustomLens, fields map[string]json.RawMessage) map[string]json.RawMessage {
	original := exifValues(fields)
	out := maps.Clone(original)
	if rules.frozen {
		for f := range keptOriginals(fields) {
			out[f] = plugin.CompactOrNull(fields[f])
		}
	}
	for _, rule := range rules.rules {
		maps.Copy(out, rule(original))
	}
	maps.Copy(out, lensFields(lenses, fields[customLensField]))
	kept := map[string]json.RawMessage{}
	for _, f := range plugin.ExifFields {
		if !plugin.SameJSON(out[f], original[f]) {
			kept[f] = original[f]
		}
	}
	raw, _ := json.Marshal(kept)
	out[exifOriginalsField] = raw
	return out
}

// keptOriginals is the EXIF values exifOriginalsField kept in fields, by
// field; empty when there are none.
func keptOriginals(fields map[string]json.RawMessage) map[string]json.RawMessage {
	var kept map[string]json.RawMessage
	_ = json.Unmarshal(fields[exifOriginalsField], &kept)
	return kept
}

// exifValues is each plugin.ExifFields field's EXIF value in fields: the one
// exifOriginalsField kept, or else the field's own, null when it's missing.
func exifValues(fields map[string]json.RawMessage) map[string]json.RawMessage {
	kept := keptOriginals(fields)
	values := make(map[string]json.RawMessage, len(plugin.ExifFields))
	for _, f := range plugin.ExifFields {
		v, ok := kept[f]
		if !ok {
			v = fields[f]
		}
		values[f] = compactOrNull(v)
	}
	return values
}

// compactOrNull is v compacted, or null when it's missing or not JSON.
func compactOrNull(v json.RawMessage) json.RawMessage {
	return plugin.CompactOrNull(v)
}

// sameJSON reports whether a and b are the same JSON value, as written
// once compacted, a missing one being null.
func sameJSON(a, b json.RawMessage) bool {
	return plugin.SameJSON(a, b)
}
