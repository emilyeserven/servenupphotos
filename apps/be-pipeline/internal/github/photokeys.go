package github

import (
	"bytes"
	"encoding/json"
	"errors"
	"net/http"
	"strconv"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// A plugin's kind with a photo key (plugin.DataKind.PhotoKey), such as the
// Places plugin's places-photos, keeps one photo's value of that key, such as
// its "places", in a file of its own named by the photo's ID, and not in the
// photo file. The pipeline's pages still read and save it under the photo's
// key: the backend adds the key to the photo files it answers with, takes it
// out of the ones it's given, and saves the kind's file instead.
//
// > Frontend analogy: a field split out of a record into a table of its own
// keyed by the record's ID, with a selector that joins it back, so components
// still read photo.places.

// photoKeyKind is a plugin's kind whose files hold one photo's value of key:
// a list, or one value when one is set (plugin.DataKind.PhotoValue).
type photoKeyKind struct {
	key, folder, allFile string
	one                  bool
}

// empty is what a photo with no file of k has under k's key: null for a kind
// of one value, or else an empty list.
func (k photoKeyKind) empty() json.RawMessage {
	if k.one {
		return json.RawMessage("null")
	}
	return json.RawMessage("[]")
}

// photoKeyKinds are the plugins' kinds with a photo key, in plugin order,
// whether the plugin is on or off, so a photo keeps its value while the
// plugin is off.
func photoKeyKinds() []photoKeyKind {
	var out []photoKeyKind
	for _, p := range plugin.All() {
		for _, k := range p.DataKinds {
			if k.PhotoKey != "" {
				out = append(out, photoKeyKind{key: k.PhotoKey, folder: k.Folder, allFile: k.AllFile, one: k.PhotoValue})
			}
		}
	}
	return out
}

// photoKeyFile is one file of a kind with a photo key: the photo's ID and
// the whole file, from which the key's value is read.
type photoKeyFile struct {
	ID *int `json:"id"`
}

// photoKeyValues is each photo's value of each photo key, by key and then
// photo ID, from the kinds' readable files as the next Commit will have them.
func (w *workspace) photoKeyValues() map[string]map[int]json.RawMessage {
	out := map[string]map[int]json.RawMessage{}
	for _, k := range photoKeyKinds() {
		byPhoto := map[int]json.RawMessage{}
		for _, p := range w.paths(w.root+"/"+k.folder, k.allFile) {
			content, ok := w.file(p)
			if !ok || w.readErr(p) != "" {
				continue
			}
			if id, value, ok := photoKeyValue(content, k); ok {
				byPhoto[id] = value
			}
		}
		out[k.key] = byPhoto
	}
	return out
}

// photoKeyValue is the photo ID and the value of k's key in content, one of
// k's files, and false when it has no ID, or the key's value isn't a list (or,
// for a kind of one value, is missing or null).
func photoKeyValue(content []byte, k photoKeyKind) (int, json.RawMessage, bool) {
	var file photoKeyFile
	var fields map[string]json.RawMessage
	if json.Unmarshal(content, &file) != nil || file.ID == nil || json.Unmarshal(content, &fields) != nil {
		return 0, nil, false
	}
	value := bytes.TrimSpace(fields[k.key])
	if len(value) == 0 || isEmptyValue(k, value) || (!k.one && value[0] != '[') {
		return 0, nil, false
	}
	return *file.ID, value, true
}

// isEmptyValue reports a value of k's key that a photo needs no file for: null,
// or an empty list for a kind of lists.
func isEmptyValue(k photoKeyKind, value json.RawMessage) bool {
	if string(compactOrNull(value)) == "null" {
		return true
	}
	var list []json.RawMessage
	return !k.one && json.Unmarshal(value, &list) == nil && len(list) == 0
}

// photoKeysOf is the photo whose file is content's value of each photo key,
// from values (see photoKeyValues), or nil when the file has no ID.
func photoKeysOf(values map[string]map[int]json.RawMessage, content []byte) map[string]json.RawMessage {
	id, ok := photoID(content)
	if !ok {
		return nil
	}
	out := map[string]json.RawMessage{}
	for key, byPhoto := range values {
		if v, ok := byPhoto[id]; ok {
			out[key] = v
		}
	}
	return out
}

// withPhotoKeys is content, a photo file, with each photo key set to its
// value in keys, or else an empty list (null for a kind of one value), for the
// pages to read. A file without an
// ID, or that isn't an object, is left as it is.
func withPhotoKeys(content []byte, keys map[string]json.RawMessage) json.RawMessage {
	if _, ok := photoID(content); !ok {
		return content
	}
	out := content
	for _, k := range photoKeyKinds() {
		value := keys[k.key]
		if value == nil {
			value = k.empty()
		}
		next, err := setTopLevelList(out, k.key, value)
		if err != nil {
			return content
		}
		out = next
	}
	return out
}

// withoutPhotoKeys is content, a photo file as a page sends it, with each
// photo key taken out, and the values it gave, by key. A key that isn't
// there has no value, so the photo's file of that kind stays as it is.
func withoutPhotoKeys(content []byte) ([]byte, map[string]json.RawMessage, error) {
	var fields map[string]json.RawMessage
	if err := json.Unmarshal(content, &fields); err != nil || fields == nil {
		return nil, nil, errors.New("the file isn't a JSON object")
	}
	given := map[string]json.RawMessage{}
	out := content
	for _, k := range photoKeyKinds() {
		raw, ok := fields[k.key]
		if !ok {
			continue
		}
		var list []json.RawMessage
		if !k.one && string(raw) != "null" && json.Unmarshal(raw, &list) != nil {
			return nil, nil, errors.New("its " + k.key + " aren't a list")
		}
		var err error
		if out, err = removeTopLevel(out, k.key); err != nil {
			return nil, nil, err
		}
		given[k.key] = raw
	}
	return out, given, nil
}

// photoKeyChanges is the files of the kinds with a photo key that saving
// given, the values a page gave by key, on the photo with id changes: each
// written as { "id", "<key>": ... }, or removed when its list is empty (or its
// value null).
func (w *workspace) photoKeyChanges(id int, given map[string]json.RawMessage) ([]ScanChange, *PublishError) {
	var out []ScanChange
	for _, k := range photoKeyKinds() {
		value, ok := given[k.key]
		if !ok {
			continue
		}
		p := w.root + "/" + k.folder + "/" + strconv.Itoa(id) + ".json"
		before, had := w.file(p)
		after, perr := photoKeyContent(id, k, value)
		if perr != nil {
			return nil, perr
		}
		switch {
		case after == nil && !had:
			continue
		case had && after != nil && bytes.Equal(before, after):
			continue
		}
		change := ScanChange{Path: p, After: after}
		if had {
			change.Before = before
		}
		out = append(out, change)
	}
	return out, nil
}

// photoKeyContent is the file of k that holds value, a list (or one value),
// as the photo with id's key, or nil when it needs none (see isEmptyValue).
func photoKeyContent(id int, k photoKeyKind, value json.RawMessage) ([]byte, *PublishError) {
	key := k.key
	var list []json.RawMessage
	if !k.one && string(value) != "null" && json.Unmarshal(value, &list) != nil {
		return nil, publishErr(http.StatusBadRequest, "The photo's %s must be a list.", key)
	}
	if !json.Valid(value) {
		return nil, publishErr(http.StatusBadRequest, "The photo's %s isn't JSON.", key)
	}
	if isEmptyValue(k, value) {
		return nil, nil
	}
	var buf bytes.Buffer
	buf.WriteString("{\n  \"id\": " + strconv.Itoa(id) + ",\n  ")
	name, _ := json.Marshal(key)
	buf.Write(name)
	buf.WriteString(": ")
	var indented bytes.Buffer
	if err := json.Indent(&indented, value, "  ", "  "); err != nil {
		return nil, publishErr(http.StatusBadRequest, "The photo's %s isn't JSON.", key)
	}
	buf.Write(indented.Bytes())
	buf.WriteString("\n}\n")
	return buf.Bytes(), nil
}
