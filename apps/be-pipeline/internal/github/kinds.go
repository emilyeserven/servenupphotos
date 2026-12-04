package github

import (
	"encoding/json"
	"fmt"
	"reflect"
	"regexp"
	"slices"
	"strings"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// combinedKind is one kind of combined data: a folder of data files and the
// combined list Commit builds from them.
type combinedKind struct {
	// name is the kind's key in the API's answers (CombinedFiles,
	// InFlightResult), in the snapshot query and in Commit's counts.
	name string
	// folder is the data folder's subfolder of the kind's files.
	folder string
	// allFile is the kind's combined list, in its folder.
	allFile string
	// plugin is the plugin's own description of the kind, for a plugin's
	// kind; nil for the host's own.
	plugin *plugin.DataKind
}

// dataKinds is the host's own kinds of combined data, photos first. With
// every plugin's kinds after them (combinedKinds), it is the one list of them
// on the Go side: Commit, the snapshot query, Combined and InFlight all go
// through it. Adding a host kind is a line here plus its field in
// CombinedFiles and InFlightResult, and its entry in scripts/data-kinds.json
// for the workflow and `pnpm photos:local` (kinds_test.go checks all three
// match). A plugin's kinds have no fields: they're kept in the answers'
// PluginKinds maps and written beside the host's kinds.
var dataKinds = []combinedKind{
	{name: "photos", folder: PhotosFolder, allFile: AllPhotosFile},
	{name: "albums", folder: Albums.Folder, allFile: Albums.AllFile},
	{name: "tags", folder: Tags.Folder, allFile: Tags.AllFile},
	{name: "genres", folder: Genres.Folder, allFile: Genres.AllFile},
	{name: "places", folder: Places.Folder, allFile: Places.AllFile},
	{name: "localizations", folder: Localizations.Folder, allFile: Localizations.AllFile},
	{name: "metainfo", folder: MetaInfo.Folder, allFile: MetaInfo.AllFile},
	{name: "cameras", folder: Cameras.Folder, allFile: Cameras.AllFile},
	{name: "lensoverrides", folder: LensOverrides.Folder, allFile: LensOverrides.AllFile},
	{name: "lenses", folder: Lenses.Folder, allFile: Lenses.AllFile},
	{name: "captions", folder: Captions.Folder, allFile: Captions.AllFile},
	{name: "timeline", folder: Trips.Folder, allFile: Trips.AllFile},
	{name: "likes", folder: ViewerLikesKind.Folder, allFile: ViewerLikesKind.AllFile},
	{name: "triplines", folder: TripLines.Folder, allFile: TripLines.AllFile},
	{name: "graphs", folder: GraphPresets.Folder, allFile: GraphPresets.AllFile},
	{name: "gear", folder: GearKind.Folder, allFile: GearKind.AllFile},
	{name: "notstored", folder: NotStoredKind.Folder, allFile: NotStoredKind.AllFile},
	{name: "photobooks", folder: PhotoBooks.Folder, allFile: PhotoBooks.AllFile},
	{name: "booklayouts", folder: BookLayouts.Folder, allFile: BookLayouts.AllFile},
	{name: "sets", folder: PhotoSets.Folder, allFile: PhotoSets.AllFile},
	{name: "plugins", folder: PluginSwitches.Folder, allFile: PluginSwitches.AllFile},
}

// combinedKinds is every kind of combined data, photos first: the host's own,
// then each plugin's, whether the plugin is on or off.
func combinedKinds() []combinedKind {
	return slices.Concat(dataKinds, pluginKinds())
}

// groupKinds is every kind but photos: the ones InFlightResult lists as
// InFlightGroups.
func groupKinds() []combinedKind {
	return combinedKinds()[1:]
}

// pluginKinds is every registered plugin's data kinds, by plugin ID. It
// panics on a kind whose key or folder another kind already has, or whose
// folder and combined file aren't named for its plugin (kindNamedFor), which
// is a mistake in the plugin, so it shows on the first request.
func pluginKinds() []combinedKind {
	var out []combinedKind
	taken := map[string]bool{}
	for _, k := range dataKinds {
		taken["key "+k.name], taken["folder "+k.folder] = true, true
	}
	for _, p := range plugin.All() {
		for i := range p.DataKinds {
			k := &p.DataKinds[i]
			if !kindKey.MatchString(k.Key) || taken["key "+k.Key] || taken["folder "+k.Folder] {
				panic(fmt.Sprintf("plugin %q: data kind %q (folder %q) is already taken, or its key isn't lowercase letters", p.ID, k.Key, k.Folder))
			}
			if !kindNamedFor(p.ID, *k) {
				panic(fmt.Sprintf("plugin %q: data kind %q must be in the folder %q (or %q) with the plugin's name in its combined file, such as %q", p.ID, k.Key, p.ID, p.ID+"-…", "ALL"+pluginFileName(p.ID)+".json"))
			}
			taken["key "+k.Key], taken["folder "+k.Folder] = true, true
			out = append(out, combinedKind{name: k.Key, folder: k.Folder, allFile: k.AllFile, plugin: k})
		}
	}
	return out
}

// kindNamedFor reports whether a plugin's data kind is named for the plugin,
// so the photo data shows whose files are whose: its folder is the plugin's ID
// (or starts with the ID and a hyphen, for a plugin with more than one kind),
// and its combined file's name has the ID in capitals, such as the Bio
// plugin's bio/ALLBIO.json or the Likes plugin's likes/LIKES.json.
func kindNamedFor(id string, k plugin.DataKind) bool {
	inFolder := k.Folder == id || strings.HasPrefix(k.Folder, id+"-")
	return inFolder && strings.Contains(k.AllFile, pluginFileName(id))
}

// pluginFileName is a plugin's ID as its combined files spell it: capitals
// with no hyphens, such as LIGHTROOMALBUMS for lightroom-albums.
func pluginFileName(id string) string {
	return strings.ToUpper(strings.ReplaceAll(id, "-", ""))
}

// kindKey is a kind's key: lowercase letters, as the snapshot query's
// aliases and the API's answers name it.
var kindKey = regexp.MustCompile(`^[a-z]+$`)

// PluginEntryKind is the EntryKind of a plugin's data kind, for SaveEntry.
func PluginEntryKind(k plugin.DataKind) EntryKind {
	return EntryKind{Name: k.Name, Folder: k.Folder, AllFile: k.AllFile}
}

// setKind puts v in the field for the kind called name in fields, or, for a
// plugin's kind, which has no field, in extra.
func setKind[T any](fields map[string]*T, extra *map[string]T, name string, v T) {
	if f, ok := fields[name]; ok {
		*f = v
		return
	}
	if *extra == nil {
		*extra = map[string]T{}
	}
	(*extra)[name] = v
}

// withExtra is plain as JSON with each of extra's entries added as a key of
// its own, so a plugin's kind sits beside the host's in the answer.
func withExtra[T any](plain any, extra map[string]T) ([]byte, error) {
	b, err := json.Marshal(plain)
	if err != nil || len(extra) == 0 {
		return b, err
	}
	var fields map[string]json.RawMessage
	if err := json.Unmarshal(b, &fields); err != nil {
		return nil, err
	}
	for name, v := range extra {
		if fields[name], err = json.Marshal(v); err != nil {
			return nil, err
		}
	}
	return json.Marshal(fields)
}

// kindFields is the fields of type T in the struct v points to, by their JSON
// name, which is a kind's name. It lets an answer keep one typed field per
// kind while the code fills them by going through dataKinds.
func kindFields[T any](v any) map[string]*T {
	s := reflect.ValueOf(v).Elem()
	fields := map[string]*T{}
	for i := range s.NumField() {
		if p, ok := s.Field(i).Addr().Interface().(*T); ok {
			fields[jsonName(s.Type().Field(i))] = p
		}
	}
	return fields
}

// jsonName is f's name in JSON, from its json tag.
func jsonName(f reflect.StructField) string {
	name, _, _ := strings.Cut(f.Tag.Get("json"), ",")
	return name
}
