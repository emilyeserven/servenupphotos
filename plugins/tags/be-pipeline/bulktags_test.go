package tags

import (
	"encoding/json"
	"slices"
	"strings"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// bulkTags is the tags temple and lanterns.
var bulkTags = []string{
	`{"id":"temple","name":"temple","description":""}`,
	`{"id":"lanterns","name":"lanterns","description":""}`,
}

const bulkAnswer = "Here you go:\n```json\n" + `{
  "photos": [
    {"photo": "a", "tags": ["Shotengai", "lanterns", "street", "Wide angle", "temple"]},
    {"photo": "b", "tags": ["temple", "matsuri"]},
    {"photo": "zzz", "tags": ["cats"]}
  ],
  "definitions": [
    {"tag": "shotengai", "definition": "a Japanese shopping street", "parent": "covered-street"},
    {"tag": "matsuri", "definition": "a Japanese festival", "parent": "temple"}
  ]
}` + "\n```"

func TestPreviewBulkTags(t *testing.T) {
	f := newFixture(t, bulkTags, map[string]string{"a": `{"tags":["temple"]}`, "b": `{"tags":[]}`})
	got, err := f.s.previewBulkTags(t.Context(), []string{photosDir + "a.json", photosDir + "b.json"}, bulkAnswer)
	if err != nil {
		t.Fatalf("previewBulkTags() error = %v", err)
	}
	a, b := got.Photos[0], got.Photos[1]
	if !slices.Equal(a.Add, []string{"shotengai", "lanterns"}) || !slices.Equal(a.Already, []string{"temple"}) {
		t.Errorf("a = %+v, want shotengai and lanterns added, temple already there", a)
	}
	if len(a.Skipped) != 2 || !strings.Contains(a.Skipped[0].Reason, "genre") || !strings.Contains(a.Skipped[1].Reason, "metadata group") {
		t.Errorf("a.Skipped = %+v, want street and Wide angle left out", a.Skipped)
	}
	if !slices.Equal(b.Add, []string{"temple", "matsuri"}) {
		t.Errorf("b.Add = %v", b.Add)
	}
	want := []BulkTagNew{
		{ID: "covered-street", ParentOnly: true},
		{ID: "shotengai", Description: "a Japanese shopping street", Parent: "covered-street"},
		{ID: "matsuri", Description: "a Japanese festival", Parent: "temple"},
	}
	if !slices.Equal(got.NewTags, want) {
		t.Errorf("NewTags = %+v, want %+v", got.NewTags, want)
	}
	if !slices.Equal(got.Unknown, []string{"zzz"}) {
		t.Errorf("Unknown = %v, want zzz", got.Unknown)
	}
	for _, bad := range []string{"no json here", `{"photos": "a"}`, `{"photos": []}`} {
		if _, err := f.s.previewBulkTags(t.Context(), []string{photosDir + "a.json"}, bad); err == nil {
			t.Errorf("previewBulkTags(%q) error = nil", bad)
		}
	}
	for _, paths := range [][]string{nil, {photosDir + "z.json"}} {
		if _, err := f.s.previewBulkTags(t.Context(), paths, bulkAnswer); err == nil {
			t.Errorf("previewBulkTags(%v) error = nil, want the pick refused", paths)
		}
	}
}

func TestPreviewBulkTagsOutsideThePick(t *testing.T) {
	f := newFixture(t, bulkTags, map[string]string{"a": `{"tags":[]}`, "b": `{"tags":[]}`, "c": `{"tags":[]}`})
	answer := `{"photos":[{"photo":"B.JSON","tags":["temple"]},{"photo":"zzz","tags":["temple"]},{"photo":"zzz","tags":["lanterns"]}]}`
	got, err := f.s.previewBulkTags(t.Context(), []string{photosDir + "a.json"}, answer)
	if err != nil {
		t.Fatalf("previewBulkTags() error = %v", err)
	}
	if len(got.Photos) != 2 || got.Photos[0].Name != "a" || got.Photos[1].Name != "b" {
		t.Fatalf("Photos = %+v, want the picked a, then b from the answer", got.Photos)
	}
	if len(got.Photos[0].Add) != 0 || !slices.Equal(got.Photos[1].Add, []string{"temple"}) {
		t.Errorf("Photos = %+v, want a unchanged and temple added to b", got.Photos)
	}
	if len(got.Others) != 1 || got.Others[0].Path != photosDir+"b.json" {
		t.Errorf("Others = %+v, want b", got.Others)
	}
	if !slices.Equal(got.Unknown, []string{"zzz"}) {
		t.Errorf("Unknown = %v, want zzz once", got.Unknown)
	}
}

func TestApplyBulkTags(t *testing.T) {
	f := newFixture(t, bulkTags, map[string]string{"a": `{"tags":["temple"]}`, "b": `{"tags":[]}`})
	got, err := f.s.applyBulkTags(t.Context(), BulkTags{
		// The child is listed before its parent; the parent is still checked first.
		NewTags: []NewTag{
			{ID: "shotengai", Description: "a Japanese shopping street", Parent: "covered-street"},
			{ID: "covered-street"},
		},
		Photos: []BulkTagsPhoto{
			{Path: photosDir + "a.json", Tags: []string{"shotengai", "temple"}},
			{Path: photosDir + "b.json", Tags: []string{"lanterns"}},
		},
	})
	if err != nil {
		t.Fatalf("applyBulkTags() error = %v", err)
	}
	if got.NewTags != 2 || got.Photos != 1 {
		t.Errorf("applyBulkTags() = %+v, want 2 new tags and the save's photo count", got)
	}
	save := f.lastSave(t)
	shotengai, _ := json.Marshal(save.New["shotengai"])
	if string(shotengai) != `{"id":"shotengai","name":"shotengai","description":"a Japanese shopping street","parent":"covered-street"}` {
		t.Errorf("shotengai = %s", shotengai)
	}
	want := []plugin.MemberEdit{{Path: photosDir + "a.json", IDs: []string{"shotengai", "temple"}}, {Path: photosDir + "b.json", IDs: []string{"lanterns"}}}
	if len(save.Members) != 2 || save.Members[0].Path != want[0].Path || !slices.Equal(save.Members[0].IDs, want[0].IDs) || save.Members[0].Replace {
		t.Errorf("Members = %+v, want %+v", save.Members, want)
	}
}

func TestApplyBulkTagsErrors(t *testing.T) {
	a := photosDir + "a.json"
	tests := []struct {
		name string
		bulk BulkTags
		want string
	}{
		{"no photos", BulkTags{}, "at least 1 photo"},
		{"taken name", BulkTags{NewTags: []NewTag{{ID: "street"}}, Photos: []BulkTagsPhoto{{Path: a, Tags: []string{"street"}}}}, "a genre has that name"},
		{"taken by a tag", BulkTags{NewTags: []NewTag{{ID: "temple"}}, Photos: []BulkTagsPhoto{{Path: a, Tags: []string{"temple"}}}}, "a tag has that name"},
		{"missing parent", BulkTags{NewTags: []NewTag{{ID: "x", Parent: "y"}}, Photos: []BulkTagsPhoto{{Path: a, Tags: []string{"x"}}}}, "to be the parent"},
		{"each other's parent", BulkTags{NewTags: []NewTag{{ID: "x", Parent: "y"}, {ID: "y", Parent: "x"}}, Photos: []BulkTagsPhoto{{Path: a, Tags: []string{"x"}}}}, "to be the parent"},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			f := newFixture(t, bulkTags, map[string]string{"a": `{"tags":["temple"]}`})
			_, err := f.s.applyBulkTags(t.Context(), tt.bulk)
			if err == nil || !strings.Contains(err.Error(), tt.want) {
				t.Errorf("applyBulkTags() error = %v, want %q", err, tt.want)
			}
			if len(f.groups.Saves) != 0 {
				t.Errorf("saved %+v, want nothing after an error", f.groups.Saves)
			}
		})
	}

	// A save that changes nothing says so.
	f := newFixture(t, bulkTags, map[string]string{"a": `{"tags":["temple"]}`})
	f.groups.Saved = plugin.GroupsSaved{Saved: plugin.Saved{Changes: []plugin.Change{}}}
	if _, err := f.s.applyBulkTags(t.Context(), BulkTags{Photos: []BulkTagsPhoto{{Path: a, Tags: []string{"temple"}}}}); err == nil || !strings.Contains(err.Error(), "nothing to change") {
		t.Errorf("applyBulkTags(nothing new) error = %v, want nothing to change", err)
	}
}
