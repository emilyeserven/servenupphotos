package github

import (
	"encoding/json"
	"fmt"
	"slices"
	"strings"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// bulkTagRepo starts a fake repo whose photo data pull request has photos,
// by file name, and the tags temple and lanterns and the genre street.
func bulkTagRepo(t *testing.T, photos map[string]string) (*fakeGitHub, *Client) {
	t.Helper()
	f, c := newFakeGitHub(t)
	files := map[string]string{
		photosDir + "ALLPHOTOS.json":                  "[]\n",
		dataRoot + "/tags/temple.json":                `{"id":"temple","name":"temple","description":""}`,
		dataRoot + "/tags/lanterns.json":              `{"id":"lanterns","name":"lanterns","description":""}`,
		dataRoot + "/genres/street.json":              `{"id":"street","name":"Street","description":""}`,
		dataRoot + "/metadata-groups/wide-angle.json": `{"id":"wide-angle","name":"Wide angle","field":"focalLength","values":[]}`,
	}
	for name, content := range photos {
		// A name starting with "/" is a file in the data folder, such as a
		// genre file that lists its photos.
		if strings.HasPrefix(name, "/") {
			files[dataRoot+name] = content
			continue
		}
		files[photosDir+name] = content
	}
	f.openPull(prBranch, withTagFiles(t, files))
	c.PluginOn = allOn
	return f, c
}

func TestPickGroupPhotos(t *testing.T) {
	_, c := bulkTagRepo(t, map[string]string{
		"a.json": `{"tags":[],"customCity":"Kyoto","createDate":"2024:04:01 10:00:00"}`,
		"b.json": `{"tags":["temple"],"city":"Kyoto","createDate":"2024:04:01 12:00:00"}`,
		"c.json": `{"tags":[],"city":"Kyoto","createDate":"2019:01:01 00:00:00"}`,
		"g.json": `{"tags":[],"customCity":"Kyoto","createDate":"2024:04:01 18:00:00"}`,
		"d.json": `{"tags":["temple","lanterns"],"customCity":"kyoto"}`,
		"e.json": `{"tags":[],"city":"Paris"}`,
		"f.json": `{"file":`,
	})
	pick := func(opts plugin.PickOptions) (plugin.Pick, []string) {
		t.Helper()
		got, err := c.PickGroupPhotos(t.Context(), baseURLSettings, Tags.Folder, opts)
		if err != nil {
			t.Fatalf("PickGroupPhotos(%+v) error = %v", opts, err)
		}
		var names []string
		for _, p := range got.Photos {
			names = append(names, p.Name)
		}
		return got, names
	}
	got, names := pick(plugin.PickOptions{})
	// Photos with tags (b, d) are never picked. a is first; g shares its
	// city and day, c its city; e shares nothing with it.
	if want := []string{"a", "g", "c"}; !slices.Equal(names, want) {
		t.Errorf("picked %v, want %v", names, want)
	}
	if got.Without != 4 || got.PhotoFiles != 7 || got.PullRequest == nil {
		t.Errorf("PickGroupPhotos() = %+v, want 4 without tags of 7 photo files", got)
	}
	if r := got.Photos[1].Related; !slices.Equal(r, []string{"same city: kyoto", "taken the same day"}) {
		t.Errorf("g related = %v", r)
	}
	if _, names := pick(plugin.PickOptions{Skip: []string{photosDir + "a.json"}}); names[0] != "c" {
		t.Errorf("pick(skip a) = %v, want c first", names)
	}
	if _, names := pick(plugin.PickOptions{Count: 2}); len(names) != 2 {
		t.Errorf("pick(count 2) = %v, want 2 photos", names)
	}
	// Any picks the first photos by path, e included though it shares
	// nothing with a.
	if _, names := pick(plugin.PickOptions{Any: true}); !slices.Equal(names, []string{"a", "c", "e", "g"}) {
		t.Errorf("pick(any) = %v, want a, c, e and g", names)
	}
	// All ignores Count and picks every photo without tags.
	if _, names := pick(plugin.PickOptions{Any: true, All: true, Count: 1}); len(names) != 4 {
		t.Errorf("pick(any, all) = %v, want all 4", names)
	}
	all := []string{"a", "b", "c", "d", "e", "f", "g"}
	var paths []string
	for _, n := range all {
		paths = append(paths, photosDir+n+".json")
	}
	if got, names := pick(plugin.PickOptions{Skip: paths}); len(names) != 0 || got.Without != 4 {
		t.Errorf("pick(skip all) = %+v, want no photos and 4 without tags", got)
	}
}

func TestPhotoScan(t *testing.T) {
	_, c := bulkTagRepo(t, map[string]string{
		"a.json": `{"tags":["temple"],"notes":"x"}`,
		"f.json": `{"file":`,
	})
	got, err := c.PhotoScan(t.Context(), baseURLSettings)
	if err != nil {
		t.Fatalf("PhotoScan() error = %v", err)
	}
	if len(got.Files) != 2 || got.PullRequest == nil || got.Branch == "" {
		t.Fatalf("PhotoScan() = %+v, want 2 files in the pull request", got)
	}
	a, f := got.Files[0], got.Files[1]
	var data struct {
		Tags  []string
		Notes string
	}
	if a.Name != "a" || a.Path != photosDir+"a.json" || json.Unmarshal(a.Data, &data) != nil || !slices.Equal(data.Tags, []string{"temple"}) || data.Notes != "x" {
		t.Errorf("a = %+v, want its tags joined in", a)
	}
	if f.Error == "" || f.Data != nil {
		t.Errorf("f = %+v, want it unreadable", f)
	}
}

func TestSaveGroupChanges(t *testing.T) {
	f, c := bulkTagRepo(t, map[string]string{
		"a.json": "{\n  \"tags\": [\n    \"temple\"\n  ],\n  \"notes\": \"old\"\n}\n",
		"b.json": "{\n  \"tags\": [\"lanterns\"]\n}\n",
	})
	a, b := photosDir+"a.json", photosDir+"b.json"
	got, err := c.SaveGroupChanges(t.Context(), baseURLSettings, Tags, plugin.GroupSave{
		Folder: "tags",
		New: map[string]any{
			"shotengai": map[string]any{"id": "shotengai", "name": "shotengai", "description": "a shopping street"},
		},
		Edit:        map[string]map[string]json.RawMessage{"temple": {"description": json.RawMessage(`"A temple."`)}},
		Delete:      []string{"lanterns"},
		Members:     []plugin.MemberEdit{{Path: a, IDs: []string{"shotengai"}}, {Path: b, IDs: []string{"temple"}, Replace: true}},
		PhotoFields: map[string]map[string]json.RawMessage{a: {"notes": json.RawMessage(`"old\n\nnew"`)}},
	})
	if err != nil {
		t.Fatalf("SaveGroupChanges() error = %v", err)
	}
	// shotengai.json new, temple.json edited (and listing b), lanterns.json
	// deleted, and a.json's notes.
	if got.Files != 3 || got.Photos != 2 || len(got.Changes) != 4 {
		t.Errorf("SaveGroupChanges() = %+v, want 3 tag files and 2 photos", got)
	}
	if w := f.writes(); len(w) != 0 {
		t.Errorf("wrote to GitHub: %v", w)
	}
	if tags := photoTags(t, c, 101); !slices.Equal(tags, []string{"shotengai", "temple"}) {
		t.Errorf("a's tags = %v, want shotengai and temple", tags)
	}
	if tags := photoTags(t, c, 102); !slices.Equal(tags, []string{"temple"}) {
		t.Errorf("b's tags = %v, want temple", tags)
	}
	temple, _ := stagedContent(t, c, dataRoot+"/tags/temple.json")
	if !strings.Contains(temple.Content, `"description":"A temple."`) && !strings.Contains(temple.Content, `"description": "A temple."`) {
		t.Errorf("temple.json = %s, want its new description", temple.Content)
	}
	if lanterns, ok := stagedContent(t, c, dataRoot+"/tags/lanterns.json"); !ok || !lanterns.Deleted {
		t.Errorf("lanterns.json = %+v, want it deleted", lanterns)
	}
	photo, _ := stagedContent(t, c, a)
	if !strings.Contains(photo.Content, `"old\n\nnew"`) {
		t.Errorf("a.json = %s, want its new notes", photo.Content)
	}

	// The same save again changes nothing, so nothing is saved.
	again, err := c.SaveGroupChanges(t.Context(), baseURLSettings, Tags, plugin.GroupSave{
		Folder:  "tags",
		Members: []plugin.MemberEdit{{Path: a, IDs: []string{"temple"}}},
	})
	if err != nil || len(again.Changes) != 0 || again.Photos != 0 {
		t.Errorf("SaveGroupChanges(nothing new) = %+v, %v; want no changes", again, err)
	}
}

func TestSaveGroupChangesErrors(t *testing.T) {
	_, c := bulkTagRepo(t, map[string]string{"a.json": `{"tags":["temple"]}`})
	a := photosDir + "a.json"
	tests := []struct {
		name string
		save plugin.GroupSave
		want string
	}{
		{"not a tag", plugin.GroupSave{Members: []plugin.MemberEdit{{Path: a, IDs: []string{"nope"}}}}, "isn't one of the tags"},
		{"deleted tag", plugin.GroupSave{Delete: []string{"temple"}, Members: []plugin.MemberEdit{{Path: a, IDs: []string{"temple"}}}}, "isn't one of the tags"},
		{"new file there", plugin.GroupSave{New: map[string]any{"temple": map[string]string{"id": "temple"}}}, "already"},
		{"edit no tag", plugin.GroupSave{Edit: map[string]map[string]json.RawMessage{"nope": {"favorite": json.RawMessage("true")}}}, "no tag"},
		{"delete no tag", plugin.GroupSave{Delete: []string{"nope"}}, "no tag"},
		{"twice", plugin.GroupSave{Members: []plugin.MemberEdit{{Path: a, IDs: []string{"lanterns"}}, {Path: a, IDs: []string{"temple"}}}}, "more than once"},
		{"not a photo", plugin.GroupSave{Members: []plugin.MemberEdit{{Path: photosDir + "z.json", IDs: []string{"temple"}}}}, "isn't a photo file"},
		{"fields not a photo", plugin.GroupSave{PhotoFields: map[string]map[string]json.RawMessage{photosDir + "z.json": {"notes": json.RawMessage(`"x"`)}}}, "isn't a photo file"},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			tt.save.Folder = "tags"
			_, err := c.SaveGroupChanges(t.Context(), baseURLSettings, Tags, tt.save)
			if err == nil || !strings.Contains(err.Error(), tt.want) {
				t.Errorf("SaveGroupChanges() error = %v, want %q", err, tt.want)
			}
		})
	}
	if n := pendingCount(t, c); n != 0 {
		t.Errorf("pending = %d files, want none after errors", n)
	}
}

func TestTagID(t *testing.T) {
	for in, want := range map[string]string{
		"Street Food": "street-food", "  café--crème ": "cafe-creme", "!!!": "", "wabi_sabi": "wabi-sabi",
	} {
		if got := tagID(in); got != want {
			t.Errorf("tagID(%q) = %q, want %q", in, got, want)
		}
	}
}

func TestBulkTagCount(t *testing.T) {
	for count, want := range map[int]int{0: 5, -3: 5, 1: 1, 12: 12, 50: 50, 80: 50} {
		if got := bulkTagCount(count); got != want {
			t.Errorf("bulkTagCount(%d) = %d, want %d", count, got, want)
		}
	}
}

func TestPickedUpTo(t *testing.T) {
	var scan baseURLScan
	var paths []string
	for i := range maxBulkTagPhotos + 10 {
		p := fmt.Sprintf("%sp%03d.json", photosDir, i)
		scan.files = append(scan.files, photoFile{path: p, content: []byte(`{"tags":[]}`)})
		paths = append(paths, p)
	}
	if got, err := pickedUpTo(scan, paths, 0); err != nil || len(got) != len(paths) {
		t.Errorf("pickedUpTo(no limit) = %d photos, %v; want %d", len(got), err, len(paths))
	}
	if _, err := picked(scan, paths); err == nil {
		t.Errorf("picked(%d paths) error = nil, want the %d limit", len(paths), maxBulkTagPhotos)
	}
	if _, err := pickedUpTo(scan, nil, 0); err == nil {
		t.Error("pickedUpTo(no paths) error = nil, want one")
	}
}
