package tags

import (
	"encoding/json"
	"slices"
	"strings"
	"testing"
)

const pruneAnswer = "```json\n" + `{
  "merge": [
    {"tag": "Lanterns", "into": "lamps", "reason": "the same thing"},
    {"tag": "lamps", "into": "lanterns", "reason": "the other way round"}
  ],
  "remove": [
    {"tag": "shrine", "reason": "too close to temple"},
    {"tag": "cats", "reason": "not a tag"}
  ],
  "reparent": [
    {"tag": "torii", "parent": "lamps", "reason": "a test"},
    {"tag": "lamps", "parent": "chochin", "reason": "a loop"},
    {"tag": "chochin", "parent": "lamps", "reason": "already there once lanterns is merged"},
    {"tag": "temple", "parent": null, "reason": "already at the top"}
  ]
}` + "\n```"

func TestPreviewPruneTags(t *testing.T) {
	f := newFixture(t, pruneTags, prunePhotos)
	got, err := f.s.previewPruneTags(t.Context(), pruneAnswer)
	if err != nil {
		t.Fatalf("previewPruneTags() error = %v", err)
	}
	if got.Tags != 6 {
		t.Errorf("Tags = %d, want 6", got.Tags)
	}
	if len(got.Merge) != 1 || got.Merge[0].Tag != "lanterns" || got.Merge[0].Into != "lamps" || got.Merge[0].Photos != 2 || !slices.Equal(got.Merge[0].Children, []string{"chochin"}) {
		t.Errorf("Merge = %+v, want only lanterns into lamps", got.Merge)
	}
	if len(got.Remove) != 1 || got.Remove[0].Tag != "shrine" || got.Remove[0].Photos != 1 || !slices.Equal(got.Remove[0].Children, []string{"torii"}) {
		t.Errorf("Remove = %+v, want shrine with 1 photo and torii under it", got.Remove)
	}
	if len(got.Reparent) != 1 || got.Reparent[0] != (PruneTagReparent{Tag: "torii", From: "temple", Parent: "lamps", Reason: "a test"}) {
		t.Errorf("Reparent = %+v, want torii from temple (shrine's parent) to lamps", got.Reparent)
	}
	var skipped []string
	for _, s := range got.Skipped {
		skipped = append(skipped, s.Change+": "+s.Reason)
	}
	want := []string{
		`merge lamps into lanterns: "lanterns" is merged into "lamps" already`,
		`remove cats: "cats" isn't a tag`,
		`put lamps under chochin: it would put "lamps" inside itself`,
		"put chochin under lamps: it's there already",
		"move temple to the top level: it's there already",
	}
	if !slices.Equal(skipped, want) {
		t.Errorf("Skipped =\n%s\nwant\n%s", strings.Join(skipped, "\n"), strings.Join(want, "\n"))
	}
	for _, bad := range []string{"no json", `{"merge": "x"}`, `{}`} {
		if _, err := f.s.previewPruneTags(t.Context(), bad); err == nil {
			t.Errorf("previewPruneTags(%q) error = nil", bad)
		}
	}
}

func TestApplyPruneTags(t *testing.T) {
	f := newFixture(t, pruneTags, prunePhotos)
	got, err := f.s.applyLibrary(t.Context(), TagLibrary{PruneTags: PruneTags{
		Merge:  []TagMerge{{Tag: "lanterns", Into: "lamps"}},
		Remove: []string{"shrine"},
	}})
	if err != nil {
		t.Fatalf("applyLibrary() error = %v", err)
	}
	// lanterns and shrine deleted; chochin and torii get new parents.
	if got.Deleted != 2 || got.Edited != 2 || got.Made != 0 {
		t.Errorf("applyLibrary() = %+v, want 2 deleted, 2 reparented", got)
	}
	save := f.lastSave(t)
	if !slices.Equal(save.Delete, []string{"lanterns", "shrine"}) {
		t.Errorf("Delete = %v, want lanterns and shrine", save.Delete)
	}
	if string(save.Edit["chochin"]["parent"]) != `"lamps"` || string(save.Edit["torii"]["parent"]) != `"temple"` {
		t.Errorf("Edit = %v, want chochin under lamps and torii under temple", save.Edit)
	}
	// a and c now have only lamps; b keeps torii, so it doesn't move.
	if got := memberOf(save, photosDir+"a.json"); !slices.Equal(got, []string{"lamps"}) {
		t.Errorf("a's tags = %v, want only lamps", got)
	}
	if got := memberOf(save, photosDir+"c.json"); !slices.Equal(got, []string{"lamps"}) {
		t.Errorf("c's tags = %v, want lamps", got)
	}
	if len(save.Members) != 2 || !save.Members[0].Replace || len(save.PhotoFields) != 0 {
		t.Errorf("Members, PhotoFields = %+v, %v, want a and c replaced, no notes", save.Members, save.PhotoFields)
	}
}

func TestApplyPruneTagsErrors(t *testing.T) {
	tests := []struct {
		name string
		req  PruneTags
		want string
	}{
		{"not a tag", PruneTags{Remove: []string{"cats"}}, "isn't a tag"},
		{"into itself", PruneTags{Merge: []TagMerge{{Tag: "lamps", Into: "lamps"}}}, "into itself"},
		{"removed target", PruneTags{Merge: []TagMerge{{Tag: "lamps", Into: "lanterns"}}, Remove: []string{"lanterns"}}, "merged into it"},
		{"loop", PruneTags{Reparent: []TagReparent{{Tag: "temple", Parent: "torii"}}}, "inside itself"},
		{"merge into child", PruneTags{Merge: []TagMerge{{Tag: "shrine", Into: "torii"}}}, "inside itself"},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			f := newFixture(t, pruneTags, prunePhotos)
			_, err := f.s.applyLibrary(t.Context(), TagLibrary{PruneTags: tt.req})
			if err == nil || !strings.Contains(err.Error(), tt.want) {
				t.Errorf("applyLibrary() error = %v, want %q", err, tt.want)
			}
			if len(f.groups.Saves) != 0 {
				t.Errorf("saved %+v, want nothing after an error", f.groups.Saves)
			}
		})
	}
	f := newFixture(t, pruneTags, map[string]string{"a": `{"tags":`})
	if _, err := f.s.applyLibrary(t.Context(), TagLibrary{PruneTags: PruneTags{Remove: []string{"lamps"}}}); err == nil || !strings.Contains(err.Error(), "couldn't be read") {
		t.Errorf("applyLibrary() with an unreadable photo error = %v", err)
	}
}

func TestApplyPruneTagsChains(t *testing.T) {
	f := newFixture(t, pruneTags, prunePhotos)
	// lanterns into lamps, then lamps into temple: a's lanterns and lamps both
	// end up temple, once.
	if _, err := f.s.applyLibrary(t.Context(), TagLibrary{PruneTags: PruneTags{
		Merge: []TagMerge{{Tag: "lanterns", Into: "lamps"}, {Tag: "lamps", Into: "temple"}},
	}}); err != nil {
		t.Fatalf("applyLibrary() error = %v", err)
	}
	save := f.lastSave(t)
	if got := memberOf(save, photosDir+"a.json"); !slices.Equal(got, []string{"temple", "shrine"}) {
		t.Errorf("a's tags = %v, want temple and shrine", got)
	}
	if string(save.Edit["chochin"]["parent"]) != `"temple"` {
		t.Errorf("chochin's edit = %v, want it under temple", save.Edit["chochin"])
	}
}

func TestPruneTagsNotes(t *testing.T) {
	f := newFixture(t, pruneTags, prunePhotos)
	answer := `{"remove": [{"tag": "torii", "reason": "1 photo"}], "notes": [{"photo": "b", "note": "Shows a torii gate; torii isn't a tag, since only 1 photo has one."}, {"photo": "zz", "note": "x"}]}`
	got, err := f.s.previewPruneTags(t.Context(), answer)
	if err != nil {
		t.Fatalf("previewPruneTags() error = %v", err)
	}
	if len(got.Notes) != 1 || got.Notes[0].Photo != "b" || len(got.Skipped) != 1 {
		t.Fatalf("Notes, Skipped = %+v, %+v, want b's note and zz left out", got.Notes, got.Skipped)
	}
	_, err = f.s.applyLibrary(t.Context(), TagLibrary{PruneTags: PruneTags{Remove: []string{"torii"}}, Notes: []PhotoNote{{Path: got.Notes[0].Path, Note: got.Notes[0].Note}}})
	if err != nil {
		t.Fatalf("applyLibrary() error = %v", err)
	}
	save := f.lastSave(t)
	var note string
	if json.Unmarshal(save.PhotoFields[photosDir+"b.json"]["notes"], &note) != nil || !strings.HasPrefix(note, "Shows a torii gate") {
		t.Errorf("b's notes = %s, want the note", save.PhotoFields[photosDir+"b.json"]["notes"])
	}
	if got := memberOf(save, photosDir+"b.json"); got == nil || len(got) != 0 {
		t.Errorf("b's tags = %#v, want torii taken off", got)
	}
}
