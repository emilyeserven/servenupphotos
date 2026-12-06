package github

import (
	"encoding/json"
	"errors"
	"net/http"
	"os"
	"path"
	"slices"
	"sort"
	"strings"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// testBio is the kind the test plugin registers in this package's tests: a
// stand-in for the Bio plugin's bio file, with a photo list WithoutPhoto
// takes a deleted photo off.
type testBio struct {
	ID     string `json:"id"`
	Text   string `json:"text"`
	Photos []struct {
		Photo string `json:"photo"`
	} `json:"photos"`
}

// testRename is a file of the stand-in Camera Overrides plugin registered in
// this package's tests: the photos from Camera get Name as their camera.
type testRename struct {
	Camera string `json:"camera"`
	Name   string `json:"name"`
}

func init() {
	plugin.Register(plugin.Plugin{ID: "bio", DataKinds: []plugin.DataKind{{
		Key: "bio", Name: "bio", Folder: "bio", AllFile: "ALLBIO.json",
		WithoutPhoto: func(entry json.RawMessage, photo plugin.DeletedPhoto) (any, bool) {
			var bio testBio
			if json.Unmarshal(entry, &bio) != nil {
				return nil, false
			}
			n := len(bio.Photos)
			bio.Photos = slices.DeleteFunc(bio.Photos, func(p struct {
				Photo string `json:"photo"`
			}) bool {
				return p.Photo == photo.File
			})
			return bio, len(bio.Photos) != n
		},
	}}})
	plugin.Register(plugin.Plugin{ID: "books", DataKinds: []plugin.DataKind{
		{Key: "photobooks", Name: "photo book", Folder: "books", AllFile: "BOOKS.json"},
		{Key: "booklayouts", Name: "standard layouts file", Folder: "books-layouts", AllFile: "BOOKSLAYOUTS.json"},
	}})
	plugin.Register(plugin.Plugin{
		ID: "camera-overrides",
		DataKinds: []plugin.DataKind{{
			Key: "cameras", Name: "camera override", Folder: "camera-overrides", AllFile: "CAMERAOVERRIDES.json",
		}},
		FieldRules: func(files map[string][]json.RawMessage) func(exif, photo map[string]json.RawMessage) map[string]json.RawMessage {
			names := map[string]json.RawMessage{}
			for _, f := range files["camera-overrides"] {
				var r testRename
				if json.Unmarshal(f, &r) == nil {
					camera, _ := json.Marshal(r.Camera)
					names[string(camera)], _ = json.Marshal(r.Name)
				}
			}
			return func(exif, _ map[string]json.RawMessage) map[string]json.RawMessage {
				if name, ok := names[string(exif["camera"])]; ok {
					return map[string]json.RawMessage{"camera": name}
				}
				return nil
			}
		},
	})
	// A stand-in for the Caption Templates plugin, so Commit still combines
	// CAPTIONS.json in the tests here.
	plugin.Register(plugin.Plugin{ID: "captions", DataKinds: []plugin.DataKind{{
		Key: "captions", Name: "caption template", Folder: "captions", AllFile: "CAPTIONS.json",
	}}})
	plugin.Register(plugin.Plugin{
		ID: "metadata-groups",
		DataKinds: []plugin.DataKind{{
			Key: "metainfo", Name: "metadata group", Folder: "metadata-groups", AllFile: "METADATAGROUPS.json",
		}},
		TakenNames: func(files map[string][]json.RawMessage) map[string]string {
			names := map[string]string{}
			for _, f := range files["metadata-groups"] {
				var g struct{ Name string }
				if json.Unmarshal(f, &g) == nil {
					names[g.Name] = "a metadata group has that name"
				}
			}
			return names
		},
	})
	plugin.Register(plugin.Plugin{ID: "compare", DataKinds: []plugin.DataKind{{
		Key: "compare", Name: "compare mark", Folder: "compare", AllFile: "COMPARE.json",
		HidesPhoto: func(entry json.RawMessage) []int {
			var group testCompareGroup
			if json.Unmarshal(entry, &group) != nil {
				return nil
			}
			var ids []int
			for _, lost := range group.Unselected {
				ids = append(ids, lost.ID)
			}
			return ids
		},
	}}})
	plugin.Register(plugin.Plugin{ID: "gear-photos", DataKinds: []plugin.DataKind{{
		Key: "gearphotos", Name: "gear picture", Folder: "gear-photos", AllFile: "GEARPHOTOS.json",
	}}})
	// A stand-in for the Genres plugin's kind, whose files list their
	// photos, so the genre tests here run as they did before it moved.
	plugin.Register(plugin.Plugin{ID: "genres", DataKinds: []plugin.DataKind{{
		Key: "genres", Name: "genre", Folder: "genres", AllFile: "ALLGENRES.json", ListsPhotos: true,
	}}})
	// A stand-in for the Grid plugin's view switches, so Commit still combines
	// GRIDVIEWS.json in the tests here.
	plugin.Register(plugin.Plugin{ID: "grid", DataKinds: []plugin.DataKind{{
		Key: "gridviews", Name: "Grid view switch", Folder: "grid-views", AllFile: "GRIDVIEWS.json",
	}}})
	// A stand-in for the Custom Lenses plugin, so Commit still combines
	// LENSES.json in the tests here, and keeps each photo's customLens in
	// lenses-photos (plugin.DataKind.PhotoValue): a photo whose customLens is a
	// lens's ID gets its name as its lens, from a rule that reads the photo.
	plugin.Register(plugin.Plugin{
		ID: "lenses",
		DataKinds: []plugin.DataKind{
			{Key: "lenses", Name: "custom lens", Folder: "lenses", AllFile: "LENSES.json"},
			plugin.PhotoValueKind("lensesphotos", "photo's custom lens", "lenses-photos", "LENSESPHOTOS.json", "customLens"),
		},
		FieldRules: func(files map[string][]json.RawMessage) func(exif, photo map[string]json.RawMessage) map[string]json.RawMessage {
			names := map[string]json.RawMessage{}
			for _, f := range files["lenses"] {
				var l struct{ ID, Name string }
				if json.Unmarshal(f, &l) == nil {
					id, _ := json.Marshal(l.ID)
					names[string(id)], _ = json.Marshal(l.Name)
				}
			}
			return func(_, photo map[string]json.RawMessage) map[string]json.RawMessage {
				if name, ok := names[string(photo["customLens"])]; ok {
					return map[string]json.RawMessage{"lens": name}
				}
				return nil
			}
		},
	})
	plugin.Register(plugin.Plugin{ID: "likes", DataKinds: []plugin.DataKind{{
		Key: "likes", Name: "viewer", Folder: "likes", AllFile: "LIKES.json",
		WithoutPhoto: func(entry json.RawMessage, photo plugin.DeletedPhoto) (any, bool) {
			var likes testLikes
			if json.Unmarshal(entry, &likes) != nil {
				return nil, false
			}
			n := len(likes.Photos)
			likes.Photos = slices.DeleteFunc(likes.Photos, func(id int) bool { return id == photo.ID })
			return likes, len(likes.Photos) != n
		},
	}}})
	// The Places plugin's places-photos, each photo's places (plugin.DataKind.PhotoKey).
	plugin.Register(plugin.Plugin{ID: "places", DataKinds: []plugin.DataKind{
		plugin.PhotoKeyKind("placesphotos", "photo's places", "places-photos", "PLACESPHOTOS.json", "places"),
	}})
	plugin.Register(plugin.Plugin{ID: "raw-vs-edited", DataKinds: []plugin.DataKind{{
		Key: "rawvsedited", Name: "unedited original", Folder: "raw-vs-edited", AllFile: "RAWVSEDITED.json",
		WithoutPhoto: func(entry json.RawMessage, photo plugin.DeletedPhoto) (any, bool) {
			return nil, testOriginalOf(entry, photo) != ""
		},
		OriginalImage: testOriginalOf,
	}}})
	// A stand-in for the Tags plugin's kind, whose files list their
	// photos, so the tag tests here run as they did before it moved.
	plugin.Register(plugin.Plugin{ID: "tags", DataKinds: []plugin.DataKind{{
		Key: "tags", Name: "tag", Folder: "tags", AllFile: "ALLTAGS.json", ListsPhotos: true,
	}}})
	plugin.Register(plugin.Plugin{
		ID: "trips",
		DataKinds: []plugin.DataKind{
			{Key: "trips", Name: "Trip", Folder: "trips", AllFile: "TRIPS.json"},
			{Key: "triplines", Name: "trip line", Folder: "trips-lines", AllFile: "TRIPSLINES.json", Baked: []string{"TRIPLINES.geo.json", "TRIPPAGES.json"}},
		},
		Commit: testTripsCommit,
	})
}

// emptyTripLinesMap is the trip lines map the stand-in Trips plugin bakes.
const emptyTripLinesMap = "{\n  \"type\": \"FeatureCollection\",\n  \"features\": []\n}\n"

// testTripsCommit is the stand-in Trips plugin's Commit: it bakes an empty
// trip lines map and no Trip pages, and counts the trip line files it's given.
func testTripsCommit(view plugin.CommitView) (plugin.CommitResult, error) {
	return plugin.CommitResult{
		Baked: map[string]any{
			"trips-lines/TRIPLINES.geo.json": struct {
				Type     string `json:"type"`
				Features []any  `json:"features"`
			}{"FeatureCollection", []any{}},
			"trips-lines/TRIPPAGES.json": []any{},
		},
		Counts: map[string]int{"tripLineFiles": len(view.Files("trips-lines"))},
	}, nil
}

// testOriginalOf is the third test plugin's kind's original: a stand-in for the Raw vs Edited
// plugin's files, one photo's unedited original by its ID, whose R2 key goes with the photo.
func testOriginalOf(entry json.RawMessage, photo plugin.DeletedPhoto) string {
	var original struct {
		ID     int `json:"id"`
		Images struct {
			Key string `json:"key"`
		} `json:"images"`
	}
	if json.Unmarshal(entry, &original) != nil || original.ID != photo.ID {
		return ""
	}
	return original.Images.Key
}

// testCompareGroup is a stand-in for the Compare plugin's files: one compare
// group, whose Unselected photos (the ones that lost in it) are hidden from
// the portfolio.
type testCompareGroup struct {
	Unselected []struct {
		ID int `json:"id"`
	} `json:"unselected"`
}

// testLikes is the second test plugin's kind: a stand-in for the Likes
// plugin's files, one person's liked photo IDs, which WithoutPhoto takes a
// deleted photo's ID out of.
type testLikes struct {
	ID         string `json:"id"`
	Name       string `json:"name"`
	Photos     []int  `json:"photos"`
	ImportedAt string `json:"importedAt"`
}

// kindNames is kinds' names, sorted and joined by spaces.
func kindNames(kinds []combinedKind) string {
	out := make([]string, 0, len(kinds))
	for _, k := range kinds {
		out = append(out, k.name)
	}
	sort.Strings(out)
	return strings.Join(out, " ")
}

// fieldNames is the keys of fields, sorted and joined by spaces.
func fieldNames[T any](fields map[string]*T) string {
	out := make([]string, 0, len(fields))
	for name := range fields {
		out = append(out, name)
	}
	sort.Strings(out)
	return strings.Join(out, " ")
}

func TestEveryKindHasItsFields(t *testing.T) {
	if got, want := fieldNames(kindFields[InFlightAllPhotos](&CombinedFiles{})), kindNames(dataKinds); got != want {
		t.Errorf("CombinedFiles fields = %s, want %s", got, want)
	}
	if got, want := fieldNames(kindFields[InFlightGroups](&InFlightResult{})), kindNames(dataKinds[1:]); got != want {
		t.Errorf("InFlightResult groups = %s, want %s", got, want)
	}
}

// TestKindsMatchTheScriptsList keeps dataKinds and the host's kinds in
// scripts/data-kinds.json (the ones with no plugin), which the "Combine photo
// data" workflow and `pnpm photos:local` read, the same kinds in the same
// order. Each plugin's Go tests check its own.
func TestKindsMatchTheScriptsList(t *testing.T) {
	b, err := os.ReadFile("../../../../scripts/data-kinds.json")
	if err != nil {
		t.Fatal(err)
	}
	var all []struct{ Folder, All, Plugin string }
	if err := json.Unmarshal(b, &all); err != nil {
		t.Fatal(err)
	}
	listed := slices.DeleteFunc(all, func(k struct{ Folder, All, Plugin string }) bool { return k.Plugin != "" })
	if len(listed) != len(dataKinds) {
		t.Fatalf("scripts/data-kinds.json has %d kinds, want %d", len(listed), len(dataKinds))
	}
	for i, k := range dataKinds {
		if listed[i].Folder != k.folder || listed[i].All != k.allFile {
			t.Errorf("scripts/data-kinds.json[%d] = %+v, want %s %s", i, listed[i], k.folder, k.allFile)
		}
	}
}

func TestTreeQueryReadsEveryKind(t *testing.T) {
	query := treeQuery()
	for _, k := range combinedKinds() {
		field := "    " + k.name + ": object(expression: $" + k.name + ") { ...files }\n"
		if !strings.Contains(query, field) || !strings.Contains(query, "$"+k.name+": String!") {
			t.Errorf("treeQuery doesn't read %s", k.name)
		}
	}
}

// A plugin's kind is saved, combined by Commit and answered beside the
// host's kinds, with no field of its own.
func TestPluginKindSavedThenCommitted(t *testing.T) {
	f, c := newFakeGitHub(t)
	f.openPull(prBranch, with(emptyLists, map[string]string{}))
	kind := EntryKind{Name: "bio", Folder: "bio", AllFile: "ALLBIO.json"}
	first := map[string]any{"id": "bio", "text": "Hi"}
	if _, err := c.SaveEntry(t.Context(), pullGH, kind, "bio", first, nil); err != nil {
		t.Fatalf("SaveEntry() error = %v", err)
	}
	got, err := c.SaveEntry(t.Context(), pullGH, kind, "bio", map[string]any{"id": "bio", "text": "Hello"}, nil)
	if err != nil || !strings.Contains(string(got.Before), `"Hi"`) {
		t.Fatalf("second SaveEntry() = %s, %v; want the first save before it", got.Before, err)
	}
	inFlight, err := c.InFlight(t.Context(), pullGH)
	if err != nil || len(inFlight.PluginKinds["bio"].Files) != 1 {
		t.Fatalf("InFlight() plugin files = %+v, %v; want the bio file", inFlight.PluginKinds, err)
	}
	if b, _ := json.Marshal(inFlight); !strings.Contains(string(b), `"bio":{"folder":`) {
		t.Errorf("InFlight() as JSON = %s, want the bio kind beside the others", b)
	}
	if _, err := c.CommitCombined(t.Context(), pullGH, nil); err != nil {
		t.Fatalf("CommitCombined() error = %v", err)
	}
	all, _ := f.file(prBranch, path.Join(dataRoot, "bio", "ALLBIO.json"))
	if !strings.Contains(all, `"Hello"`) {
		t.Errorf("ALLBIO.json = %s, want the saved bio", all)
	}
	combined, err := c.Combined(t.Context(), pullGH)
	if err != nil || combined.Head == nil || !combined.Head.PluginKinds["bio"].Found {
		t.Fatalf("Combined() = %+v, %v; want the bio's combined list at the head", combined.Head, err)
	}
	if b, _ := json.Marshal(combined); !strings.Contains(string(b), `"bio":{`) || !strings.Contains(string(b), `"branch":`) {
		t.Errorf("Combined() as JSON = %s, want the bio kind beside the others", b)
	}
}

func TestKindNamedFor(t *testing.T) {
	cases := []struct {
		id     string
		kind   plugin.DataKind
		expect bool
	}{
		{"bio", plugin.DataKind{Folder: "bio", AllFile: "ALLBIO.json"}, true},
		{"likes", plugin.DataKind{Folder: "likes", AllFile: "LIKES.json"}, true},
		{"photo-books", plugin.DataKind{Folder: "photo-books-layouts", AllFile: "ALLPHOTOBOOKSLAYOUTS.json"}, true},
		{"likes", plugin.DataKind{Folder: "viewers", AllFile: "LIKES.json"}, false},
		{"likes", plugin.DataKind{Folder: "likes", AllFile: "VIEWERS.json"}, false},
		{"likes", plugin.DataKind{Folder: "likesextra", AllFile: "LIKES.json"}, false},
	}
	for _, c := range cases {
		if got := kindNamedFor(c.id, c.kind); got != c.expect {
			t.Errorf("kindNamedFor(%q, %s/%s) = %v, want %v", c.id, c.kind.Folder, c.kind.AllFile, got, c.expect)
		}
	}
}

// A plugin kind's clash check sees the file being saved and the kind's other
// files, and a message from it refuses the save with a 409.
func TestPluginKindClash(t *testing.T) {
	f, c := newFakeGitHub(t)
	f.openPull(prBranch, with(emptyLists, map[string]string{
		dataRoot + "/bio/other.json": `{"id":"other","photos":[7]}`,
	}))
	kind := EntryKind{Name: "bio", Folder: "bio", AllFile: "ALLBIO.json"}
	var seen []string
	clash := func(entry json.RawMessage, others []json.RawMessage) string {
		seen = append(seen, string(entry))
		for _, o := range others {
			seen = append(seen, string(o))
		}
		if strings.Contains(string(entry), "7") {
			return "Photo 7 is taken."
		}
		return ""
	}
	_, err := c.SaveEntry(t.Context(), pullGH, kind, "mine", map[string]any{"id": "mine", "photos": []int{7}}, clash)
	var perr *PublishError
	if !errors.As(err, &perr) || perr.Status != http.StatusConflict || perr.Message != "Photo 7 is taken." {
		t.Fatalf("SaveEntry() error = %v, want the clash as a 409", err)
	}
	if len(seen) != 2 || !strings.Contains(seen[1], `"other"`) {
		t.Errorf("clash saw %q, want the file being saved and the other file", seen)
	}
	if _, err := c.SaveEntry(t.Context(), pullGH, kind, "mine", map[string]any{"id": "mine", "photos": []int{8}}, clash); err != nil {
		t.Errorf("SaveEntry() with no clash error = %v", err)
	}
}

// A plugin kind's in-use check sees the ID being removed and the kind's other
// files, and a message from it refuses the removal with a 409.
func TestPluginKindInUse(t *testing.T) {
	f, c := newFakeGitHub(t)
	f.openPull(prBranch, with(emptyLists, map[string]string{
		dataRoot + "/bio/group.json":  `{"id":"group"}`,
		dataRoot + "/bio/member.json": `{"id":"member","group":"group"}`,
	}))
	kind := EntryKind{Name: "bio", Folder: "bio", AllFile: "ALLBIO.json"}
	inUse := func(id string, others []json.RawMessage) string {
		for _, o := range others {
			if strings.Contains(string(o), `"group":"`+id+`"`) {
				return "It's still in use."
			}
		}
		return ""
	}
	_, err := c.DeleteEntry(t.Context(), pullGH, kind, "group", inUse)
	var perr *PublishError
	if !errors.As(err, &perr) || perr.Status != http.StatusConflict || perr.Message != "It's still in use." {
		t.Fatalf("DeleteEntry(group in use) error = %v, want the check's message as a 409", err)
	}
	if _, err := c.DeleteEntry(t.Context(), pullGH, kind, "member", inUse); err != nil {
		t.Errorf("DeleteEntry(member) error = %v", err)
	}
}
