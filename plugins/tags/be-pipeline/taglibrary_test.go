package tags

import (
	"encoding/json"
	"slices"
	"strings"
	"testing"
)

const libraryAnswer = "Here you go:\n```json\n" + `{
  "newTags": [
    {"tag": "Paper Lanterns", "description": "lanterns of paper", "parent": "lanterns", "reason": "a kind of lantern"},
    {"tag": "temple", "reason": "already a tag"}
  ],
  "rename": [{"tag": "lamps", "to": "lamp", "reason": "singular"}],
  "merge": [{"tag": "chochin", "into": "paper-lanterns", "reason": "the same"}],
  "remove": [{"tag": "torii", "reason": "too few photos"}],
  "reparent": [{"tag": "shrine", "parent": null, "reason": "not a temple"}],
  "describe": [{"tag": "lamp", "description": "  a lamp  "}, {"tag": "cats", "description": "x"}],
  "photos": [
    {"photo": "a", "add": ["paper-lanterns", "lamps"], "remove": ["shrine"], "reason": "it shows paper lanterns"},
    {"photo": "nope", "add": ["temple"]},
    {"photo": "c.json", "add": ["lanterns"]}
  ],
  "notes": [{"photo": "b", "note": "Has a torii gate; torii was dropped as a tag with one photo."}]
}` + "\n```"

func TestPreviewTagLibrary(t *testing.T) {
	f := newFixture(t, pruneTags, prunePhotos)
	got, err := f.s.previewTagLibrary(t.Context(), libraryAnswer)
	if err != nil {
		t.Fatalf("previewTagLibrary() error = %v", err)
	}
	if got.Tags != 6 || got.Photos != 3 || got.MinPhotos != 3 {
		t.Errorf("Tags, Photos, MinPhotos = %d, %d, %d, want 6, 3, 3", got.Tags, got.Photos, got.MinPhotos)
	}
	if len(got.NewTags) != 1 || got.NewTags[0] != (TagLibraryNewTag{Tag: "paper-lanterns", Description: "lanterns of paper", Parent: "lanterns", Reason: "a kind of lantern"}) {
		t.Errorf("NewTags = %+v, want paper-lanterns under lanterns", got.NewTags)
	}
	if len(got.Rename) != 1 || got.Rename[0].To != "lamp" || got.Rename[0].Photos != 1 {
		t.Errorf("Rename = %+v, want lamps to lamp with 1 photo", got.Rename)
	}
	if len(got.Merge) != 1 || len(got.Remove) != 1 || len(got.Reparent) != 1 || got.Reparent[0].From != "temple" {
		t.Errorf("Merge, Remove, Reparent = %+v, %+v, %+v", got.Merge, got.Remove, got.Reparent)
	}
	if len(got.Describe) != 1 || got.Describe[0].Description != "a lamp" {
		t.Errorf("Describe = %+v, want lamp's", got.Describe)
	}
	// a had lamps (now lamp), lanterns and shrine: it loses shrine and gets
	// paper-lanterns; lamps is lamp already.
	if len(got.Edits) != 1 || !slices.Equal(got.Edits[0].Add, []string{"paper-lanterns"}) || !slices.Equal(got.Edits[0].Remove, []string{"shrine"}) || !slices.Equal(got.Edits[0].Tags, []string{"lamp", "lanterns", "shrine"}) {
		t.Errorf("Edits = %+v, want paper-lanterns added to a and shrine taken off", got.Edits)
	}
	if len(got.Notes) != 1 || got.Notes[0].Photo != "b" {
		t.Errorf("Notes = %+v, want one for b", got.Notes)
	}
	var skipped []string
	for _, s := range got.Skipped {
		skipped = append(skipped, s.Change+": "+s.Reason)
	}
	want := []string{
		`make temple: "temple" can't be a new tag: a tag has that name`,
		`describe cats: "cats" isn't a tag`,
		"change the tags of nope: it isn't a readable photo file",
		"change the tags of c: it has those tags already",
	}
	if !slices.Equal(skipped, want) {
		t.Errorf("Skipped =\n%s\nwant\n%s", strings.Join(skipped, "\n"), strings.Join(want, "\n"))
	}
	var few []string
	for _, f := range got.FewPhotos {
		few = append(few, f.Tag)
	}
	// After the changes: lanterns on a and c, lamp and paper-lanterns on a,
	// temple and shrine on none.
	if !slices.Equal(few, []string{"lamp", "lanterns", "paper-lanterns", "shrine", "temple"}) {
		t.Errorf("FewPhotos = %v", few)
	}
	if !slices.Equal(got.FewPhotos[1].PhotoNames, []string{"a", "c"}) {
		t.Errorf("lanterns' PhotoNames = %v, want a and c", got.FewPhotos[1].PhotoNames)
	}
	if got.FewPhotos[3].PhotoNames == nil || len(got.FewPhotos[3].PhotoNames) != 0 {
		t.Errorf("shrine's PhotoNames = %#v, want empty", got.FewPhotos[3].PhotoNames)
	}
}

func TestApplyTagLibrary(t *testing.T) {
	f := newFixture(t, pruneTags, prunePhotos)
	got, err := f.s.applyLibrary(t.Context(), cleanLibrary(TagLibrary{
		NewTags:   []NewTag{{ID: "paper-lanterns", Description: "lanterns of paper", Parent: "lanterns"}},
		Rename:    []TagRename{{Tag: "lamps", To: "lamp"}},
		PruneTags: PruneTags{Merge: []TagMerge{{Tag: "chochin", Into: "paper-lanterns"}}, Remove: []string{"torii"}},
		Describe:  []TagDescribe{{Tag: "temple", Description: "a place of worship"}},
		Photos:    []TagLibraryPhoto{{Path: photosDir + "a.json", Add: []string{"paper-lanterns"}, Remove: []string{"shrine"}}},
		Notes:     []PhotoNote{{Path: photosDir + "b.json", Note: "Has a torii gate."}},
	}))
	if err != nil {
		t.Fatalf("applyLibrary() error = %v", err)
	}
	// Made paper-lanterns and lamp; deleted lamps, chochin and torii;
	// described temple.
	if got.Made != 2 || got.Deleted != 3 || got.Edited != 1 {
		t.Errorf("applyLibrary() = %+v, want 2 made, 3 deleted, 1 edited", got)
	}
	save := f.lastSave(t)
	paper, _ := json.Marshal(save.New["paper-lanterns"])
	lamp, _ := json.Marshal(save.New["lamp"])
	if string(paper) != `{"id":"paper-lanterns","name":"paper-lanterns","description":"lanterns of paper","parent":"lanterns"}` || string(lamp) != `{"id":"lamp","name":"lamp","description":""}` {
		t.Errorf("New = %s, %s, want paper-lanterns under lanterns and a top-level lamp", paper, lamp)
	}
	if !slices.Equal(save.Delete, []string{"chochin", "lamps", "torii"}) {
		t.Errorf("Delete = %v", save.Delete)
	}
	if string(save.Edit["temple"]["description"]) != `"a place of worship"` {
		t.Errorf("Edit = %v, want temple's new description", save.Edit)
	}
	if got := memberOf(save, photosDir+"a.json"); !slices.Equal(got, []string{"lamp", "lanterns", "paper-lanterns"}) {
		t.Errorf("a's tags = %v", got)
	}
	if got := memberOf(save, photosDir+"b.json"); got == nil || len(got) != 0 {
		t.Errorf("b's tags = %#v, want torii taken off", got)
	}
	if string(save.PhotoFields[photosDir+"b.json"]["notes"]) != `"Has a torii gate."` {
		t.Errorf("PhotoFields = %v, want b's note", save.PhotoFields)
	}
	if got.Photos != 1 || got.Branch != "" {
		t.Errorf("applyLibrary() = %+v, want the save's counts", got)
	}
}

func TestApplyTagLibraryAppendsNotes(t *testing.T) {
	f := newFixture(t, pruneTags, map[string]string{"a": `{"tags":[],"notes":"Old note."}`})
	if _, err := f.s.applyLibrary(t.Context(), TagLibrary{Notes: []PhotoNote{{Path: photosDir + "a.json", Note: "New note."}}}); err != nil {
		t.Fatalf("applyLibrary() error = %v", err)
	}
	if got := string(f.lastSave(t).PhotoFields[photosDir+"a.json"]["notes"]); got != `"Old note.\n\nNew note."` {
		t.Errorf("a's notes = %s, want both notes", got)
	}
}

func TestApplyTagLibraryErrors(t *testing.T) {
	tests := []struct {
		name string
		req  TagLibrary
		want string
	}{
		{"taken ID", TagLibrary{NewTags: []NewTag{{ID: "lamps"}}}, "can't be a new tag"},
		{"taken by a genre", TagLibrary{NewTags: []NewTag{{ID: "street"}}}, "a genre has that name"},
		{"bad ID", TagLibrary{NewTags: []NewTag{{ID: "Paper Lanterns"}}}, "lowercase"},
		{"bad parent", TagLibrary{NewTags: []NewTag{{ID: "x", Parent: "cats"}}}, "isn't a tag"},
		{"unknown photo", TagLibrary{Photos: []TagLibraryPhoto{{Path: "z.json", Add: []string{"lamps"}}}}, "readable photo"},
		{"removed tag", TagLibrary{PruneTags: PruneTags{Remove: []string{"lamps"}}, Photos: []TagLibraryPhoto{{Path: photosDir + "b.json", Add: []string{"lamps"}}}}, "is removed"},
		{"empty note", TagLibrary{Notes: []PhotoNote{{Path: photosDir + "b.json", Note: " "}}}, "empty"},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			f := newFixture(t, pruneTags, prunePhotos)
			_, err := f.s.applyLibrary(t.Context(), tt.req)
			if err == nil || !strings.Contains(err.Error(), tt.want) {
				t.Errorf("applyLibrary() error = %v, want %q", err, tt.want)
			}
			if len(f.groups.Saves) != 0 {
				t.Errorf("saved %+v, want nothing after an error", f.groups.Saves)
			}
		})
	}
}

func TestExportTagLibrary(t *testing.T) {
	f := newFixture(t, pruneTags, map[string]string{
		"a": `{"id":7,"title":"Lanterns","city":"Kyoto","customCountry":"Japan","tags":["lanterns"],"notes":"for me"}`,
		"b": `{"tags":`,
	})
	l, err := f.s.librarian(t.Context())
	if err != nil {
		t.Fatal(err)
	}
	got := l.export()
	if len(got.Tags) != 6 || got.Tags[0].Tag != "chochin" || got.Tags[0].Parent != "lanterns" {
		t.Errorf("Tags = %+v, want 6 sorted by ID", got.Tags)
	}
	if i := slices.IndexFunc(got.Tags, func(t TagLibraryTag) bool { return t.Tag == "lanterns" }); got.Tags[i].Photos != 1 {
		t.Errorf("lanterns = %+v, want 1 photo", got.Tags[i])
	}
	if len(got.Photos) != 1 {
		t.Fatalf("Photos = %+v, want a", got.Photos)
	}
	p := got.Photos[0]
	if p.Photo != "a" || p.Country != "Japan" || p.City != "Kyoto" || p.Notes != "for me" || !slices.Equal(p.Tags, []string{"lanterns"}) || p.Path != photosDir+"a.json" || p.ID == nil || *p.ID != 7 {
		t.Errorf("Photos[0] = %+v", p)
	}
	if !slices.Equal(got.Unreadable, []string{photosDir + "b.json"}) {
		t.Errorf("Unreadable = %v, want b.json", got.Unreadable)
	}
}
