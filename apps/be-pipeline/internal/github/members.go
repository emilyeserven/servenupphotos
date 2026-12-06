package github

import (
	"bytes"
	"encoding/json"
	"errors"
	"net/http"
	"slices"
	"strconv"
	"strings"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// A kind whose files list their photos (Kind.ListsPhotos, or a plugin's
// plugin.DataKind.ListsPhotos), such as genres,
// keeps which photos are in each group in the group's file, in "photos", and
// not in the photo files. The pipeline's pages still read and save a photo's
// groups of that kind under the photo's key named for the kind's folder, such
// as "genres": the backend adds that key to the photo files it answers with,
// takes it out of the ones it's given, and saves the group files instead.
//
// > Frontend analogy: it's like a normalized store with a join kept on the
// other side. The photo "has" genres in every API answer, like a selector that
// joins two slices, but the stored data keeps the list on the genre, the way
// a playlist lists its songs rather than each song listing its playlists.

// memberKinds are the kinds whose files list their photos: the host's,
// then each plugin's (pluginMemberKinds).
func memberKinds() []Kind {
	var out []Kind
	for _, k := range kinds {
		if k.ListsPhotos {
			out = append(out, k)
		}
	}
	return append(out, pluginMemberKinds()...)
}

// pluginMemberKinds are the plugins' kinds whose files list their photos
// (plugin.DataKind.ListsPhotos), as host Kinds, in plugin order. They're
// read and saved like the host's whether the plugin is on or off, so a
// photo keeps its groups while the plugin is off.
func pluginMemberKinds() []Kind {
	var out []Kind
	for _, p := range plugin.All() {
		for _, k := range p.DataKinds {
			if k.ListsPhotos {
				out = append(out, Kind{Name: k.Name, Folder: k.Folder, AllFile: k.AllFile, ListsPhotos: true})
			}
		}
	}
	return out
}

// memberEdit is one photo's groups of a kind that lists its photos: ids are
// added to the ones it's in, or with replace become the only ones it's in.
type memberEdit struct {
	photo   int
	ids     []string
	replace bool
}

// photoMembers is the IDs of the groups of each kind that lists its photos
// that each photo is in, by kind folder and then photo ID, in the groups'
// order, as the next Commit will have them.
func (w *workspace) photoMembers() map[string]map[int][]string {
	out := map[string]map[int][]string{}
	groups := w.groups()
	for _, k := range memberKinds() {
		byPhoto := map[int][]string{}
		for _, g := range groups[k.Folder] {
			if _, ok := w.file(g.Path); !ok || g.Error != "" {
				continue
			}
			for _, id := range g.Photos {
				if !slices.Contains(byPhoto[id], g.ID) {
					byPhoto[id] = append(byPhoto[id], g.ID)
				}
			}
		}
		out[k.Folder] = byPhoto
	}
	return out
}

// listedIn is the IDs of the groups that list the photo whose file is
// content, by kind folder, from members (see photoMembers).
func listedIn(members map[string]map[int][]string, content []byte) map[string][]string {
	id, ok := photoID(content)
	if !ok {
		return nil
	}
	out := map[string][]string{}
	for folder, byPhoto := range members {
		out[folder] = byPhoto[id]
	}
	return out
}

// memberChanges is each file of kind that edits change, with the photos'
// IDs added to or taken out of its "photos", and made, new files of kind the
// same save adds, with the edits made to them too. Every one of made is in
// the result. It fails when an edit names a group that isn't one of kind's
// readable files or one of made.
func (w *workspace) memberChanges(kind Kind, made []ScanChange, edits []memberEdit) ([]ScanChange, *PublishError) {
	files, byID := w.memberFiles(kind, made)
	for _, e := range edits {
		for _, id := range e.ids {
			if !slices.ContainsFunc(files, func(f ScanChange) bool { return groupFileID(f.Path) == id }) && !byID[id] {
				return nil, publishErr(http.StatusBadRequest, "%q isn't one of the %ss, so nothing was changed.", id, kind.Name)
			}
		}
	}
	var out []ScanChange
	for _, f := range files {
		after, err := withMemberEdits(f.After, groupFileID(f.Path), edits)
		if err != nil {
			return nil, publishErr(http.StatusConflict, "%s: %s, so nothing was changed.", f.Path, err)
		}
		f.After = after
		if f.Before == nil || !bytes.Equal(f.Before, f.After) {
			out = append(out, f)
		}
	}
	return out, nil
}

// memberEditsOver is changes, files of kind a save already changes (a new
// one with no Before, a deleted one with no After), and every other readable
// file of kind, with edits made to their "photos", keeping only the files
// the save changes. A deleted file is left deleted.
func (w *workspace) memberEditsOver(kind Kind, changes []ScanChange, edits []memberEdit) ([]ScanChange, *PublishError) {
	byPath := map[string]int{}
	files, _ := w.memberFiles(kind, nil)
	for i, f := range files {
		byPath[f.Path] = i
	}
	for _, ch := range changes {
		if i, ok := byPath[ch.Path]; ok {
			files[i] = ch
		} else {
			files = append(files, ch)
		}
	}
	var out []ScanChange
	for _, f := range files {
		if f.After != nil {
			after, err := withMemberEdits(f.After, groupFileID(f.Path), edits)
			if err != nil {
				return nil, publishErr(http.StatusConflict, "%s: %s, so nothing was changed.", f.Path, err)
			}
			f.After = after
		}
		if f.Before == nil || f.After == nil || !bytes.Equal(f.Before, f.After) {
			out = append(out, f)
		}
	}
	return out, nil
}

// memberFiles is each readable file of kind as the next Commit will have
// it, then made, each unchanged so far, and the IDs of kind's groups whose
// files are named for another ID.
func (w *workspace) memberFiles(kind Kind, made []ScanChange) ([]ScanChange, map[string]bool) {
	var files []ScanChange
	byID := map[string]bool{}
	for _, g := range w.groups()[kind.Folder] {
		content, ok := w.file(g.Path)
		if !ok || g.Error != "" {
			continue
		}
		files = append(files, ScanChange{Path: g.Path, Before: content, After: content})
		byID[g.ID] = true
	}
	return append(files, made...), byID
}

// groupFileID is the ID of the group file at p, its file name.
func groupFileID(p string) string {
	name := p[strings.LastIndex(p, "/")+1:]
	return strings.TrimSuffix(name, ".json")
}

// withMemberEdits is content, the file of the group with id, with edits
// made to its "photos": each edit's photo added when id is one of its IDs,
// and taken out when it isn't and the edit replaces. The list is kept in
// order of ID.
func withMemberEdits(content []byte, id string, edits []memberEdit) ([]byte, error) {
	var current struct {
		Photos []int `json:"photos"`
	}
	if json.Unmarshal(content, &current) != nil {
		return nil, errors.New("its photos aren't a list of photo IDs")
	}
	photos := slices.Clone(current.Photos)
	for _, e := range edits {
		in := slices.Contains(e.ids, id)
		has := slices.Contains(photos, e.photo)
		switch {
		case in && !has:
			photos = append(photos, e.photo)
		case !in && has && e.replace:
			photos = slices.DeleteFunc(photos, func(p int) bool { return p == e.photo })
		}
	}
	slices.Sort(photos)
	if slices.Equal(photos, current.Photos) {
		return content, nil
	}
	return setTopLevelList(content, "photos", photoIDList(photos))
}

// photoIDList is ids as a JSON array on one line, such as [3, 12, 40].
func photoIDList(ids []int) []byte {
	parts := make([]string, len(ids))
	for i, id := range ids {
		parts[i] = strconv.Itoa(id)
	}
	return []byte("[" + strings.Join(parts, ", ") + "]")
}

// withMembers is content, a photo file, with the IDs of its groups of each
// kind that lists its photos under the kind's folder's key, such as
// "genres", as members gives them, for the pages to read. A file without an
// ID, or that isn't an object, is left as it is.
func withMembers(content []byte, members map[string]map[int][]string) json.RawMessage {
	id, ok := photoID(content)
	if !ok {
		return content
	}
	out := content
	for _, k := range memberKinds() {
		ids := members[k.Folder][id]
		if ids == nil {
			ids = []string{}
		}
		value, _ := json.Marshal(ids)
		next, err := setTopLevelList(out, k.Folder, value)
		if err != nil {
			return content
		}
		out = next
	}
	return out
}

// pageData is f's content with its groups of each kind that lists its
// photos under the kind's key, as withMembers gives them, and its photo keys,
// as withPhotoKeys gives them, for the pages to read.
func (f photoFile) pageData() json.RawMessage {
	id, ok := photoID(f.content)
	if !ok {
		return f.content
	}
	members := map[string]map[int][]string{}
	for folder, ids := range f.listed {
		members[folder] = map[int][]string{id: ids}
	}
	return withPhotoKeys(withMembers(f.content, members), f.keys)
}

// withoutMembers is content, a photo file as a page sends it, with the key of
// each kind that lists its photos taken out, and the edits that make its
// groups of each kind the ones it gave, by kind folder. A kind whose key
// isn't there has no edit, so the photo's groups of it stay as they are.
func withoutMembers(content []byte) ([]byte, map[string]memberEdit, error) {
	var fields map[string]json.RawMessage
	if err := json.Unmarshal(content, &fields); err != nil || fields == nil {
		return nil, nil, errors.New("the file isn't a JSON object")
	}
	id, hasID := photoID(content)
	edits := map[string]memberEdit{}
	out := content
	for _, k := range memberKinds() {
		raw, ok := fields[k.Folder]
		if !ok {
			continue
		}
		var ids []string
		if string(raw) != "null" && json.Unmarshal(raw, &ids) != nil {
			return nil, nil, errors.New("its " + k.Folder + " aren't a list of IDs")
		}
		var err error
		if out, err = removeTopLevel(out, k.Folder); err != nil {
			return nil, nil, err
		}
		if hasID {
			edits[k.Folder] = memberEdit{photo: id, ids: ids, replace: true}
		}
	}
	return out, edits, nil
}

// removeTopLevel is content, a JSON object, without its top-level key and
// the comma before it (or after it, for the first key). content is left as
// it is when it has no such key.
func removeTopLevel(content []byte, key string) ([]byte, error) {
	dec := json.NewDecoder(bytes.NewReader(content))
	if tok, err := dec.Token(); err != nil || tok != json.Delim('{') {
		return nil, errors.New("the file isn't a JSON object")
	}
	prev, first := int(dec.InputOffset()), true
	for dec.More() {
		tok, err := dec.Token()
		if err != nil {
			return nil, errors.New("the file isn't valid JSON")
		}
		start := prev
		end, err := skipValue(dec)
		if err != nil {
			return nil, err
		}
		if name, _ := tok.(string); name == key {
			return cutMember(content, start, end, first), nil
		}
		prev, first = end, false
	}
	return content, nil
}

// skipValue reads the next value from dec, however deep, and returns the
// offset just after it.
func skipValue(dec *json.Decoder) (int, error) {
	var value json.RawMessage
	if err := dec.Decode(&value); err != nil {
		return 0, errors.New("the file isn't valid JSON")
	}
	return int(dec.InputOffset()), nil
}

// cutMember is content without the member from start (just after what came
// before it) to end (just after its value). The comma before it goes with
// it, or for the first member the comma after it.
func cutMember(content []byte, start, end int, first bool) []byte {
	if first {
		rest := end
		for rest < len(content) && (content[rest] == ' ' || content[rest] == '\n' || content[rest] == '\r' || content[rest] == '\t') {
			rest++
		}
		if rest < len(content) && content[rest] == ',' {
			end = rest + 1
		}
		return slices.Concat(content[:start], content[end:])
	}
	return slices.Concat(content[:start], content[end:])
}
