package github

import (
	"encoding/json"
	"strings"
	"testing"
)

// placesFile is the places-photos file of the photo with ID 7, from the
// Places plugin's stand-in in kinds_test.go.
const placesFile = dataRoot + "/places-photos/7.json"

func TestUpdateSavesPlacesInThePlacesFile(t *testing.T) {
	const file = photosDir + "DSC0001.json"
	f, c := newFakeGitHub(t)
	f.openPull(prBranch, map[string]string{file: "{\n  \"id\": 7,\n  \"file\": \"DSC0001.jpg\"\n}\n"})
	got, err := c.Update(t.Context(), pullGH, file, "", json.RawMessage(`{"id":7,"file":"DSC0001.jpg","places":[{"relation":"in","id":"seoul-station"}]}`))
	if err != nil {
		t.Fatalf("Update() error = %v", err)
	}
	// The photo file itself is as it was, so only its places file changes.
	if strings.Contains(string(got.Data), "places") || len(got.Changes) != 1 || !got.Changed {
		t.Errorf("Update() = %+v, want the places left out of the photo and its places file saved", got)
	}
	saved, ok := stagedContent(t, c, placesFile)
	want := "{\n  \"id\": 7,\n  \"places\": [\n    {\n      \"relation\": \"in\",\n      \"id\": \"seoul-station\"\n    }\n  ]\n}\n"
	if !ok || saved.Content != want {
		t.Errorf("places-photos/7.json = %q, want %q", saved.Content, want)
	}

	// Leaving places out of the data leaves the photo's places as they are.
	if _, err := c.Update(t.Context(), pullGH, file, "", json.RawMessage(`{"id":7,"file":"DSC0001.jpg","title":"Night"}`)); err != nil {
		t.Fatalf("Update() without places error = %v", err)
	}
	if saved, ok := stagedContent(t, c, placesFile); !ok || saved.Content != want {
		t.Errorf("places-photos/7.json after a save without places = %q, want it as it was", saved.Content)
	}

	// No places removes the file.
	if _, err := c.Update(t.Context(), pullGH, file, "", json.RawMessage(`{"id":7,"file":"DSC0001.jpg","places":[]}`)); err != nil {
		t.Fatalf("Update() with no places error = %v", err)
	}
	if _, ok := stagedContent(t, c, placesFile); ok {
		t.Error("places-photos/7.json is still there, want it removed with the photo's last place")
	}

	if _, err := c.Update(t.Context(), pullGH, file, "", json.RawMessage(`{"id":7,"places":"Seoul"}`)); err == nil {
		t.Error("Update(places that aren't a list) error = nil, want one")
	}
}

func TestInFlightGivesEachPhotoItsPlaces(t *testing.T) {
	f, c := newFakeGitHub(t)
	f.openPull(prBranch, map[string]string{
		photosDir + "a.json": "{\n  \"id\": 7\n}\n",
		photosDir + "b.json": "{\n  \"id\": 8\n}\n",
		placesFile:           `{"id":7,"places":[{"relation":"in","id":"seoul-station"}]}`,
	})
	got, err := c.InFlight(t.Context(), pullGH)
	if err != nil {
		t.Fatalf("InFlight() error = %v", err)
	}
	if len(got.Files) != 2 || !strings.Contains(string(got.Files[0].Data), `"places": [{"relation":"in","id":"seoul-station"}]`) || !strings.Contains(string(got.Files[1].Data), `"places": []`) {
		t.Errorf("InFlight() files = %+v, want a with Seoul Station and b with no places", got.Files)
	}
}

func TestDeletePhotoRemovesItsPlaces(t *testing.T) {
	f, c := newFakeGitHub(t)
	f.openPull(prBranch, map[string]string{
		photosDir + "a.json":               "{\n  \"id\": 7\n}\n",
		placesFile:                         `{"id":7,"places":[{"relation":"in","id":"seoul-station"}]}`,
		dataRoot + "/places-photos/8.json": `{"id":8,"places":[{"relation":"in","id":"seoul-station"}]}`,
	})
	if _, err := c.DeletePhoto(t.Context(), pullGH, photosDir+"a.json"); err != nil {
		t.Fatalf("DeletePhoto() error = %v", err)
	}
	if gone, ok := stagedContent(t, c, placesFile); !ok || !gone.Deleted {
		t.Error("places-photos/7.json is still there, want it removed with its photo")
	}
	if _, ok := stagedContent(t, c, dataRoot+"/places-photos/8.json"); ok {
		t.Error("places-photos/8.json was changed, want another photo's places left as they were")
	}
}

func TestPublishSavesTheNewPhotosPlaces(t *testing.T) {
	f, c := newFakeGitHub(t)
	f.openPull(prBranch, map[string]string{photosDir + "a.json": "{\n  \"id\": 6\n}\n"})
	photo := Photo{Name: "b", File: "b.jpg", Places: []PhotoPlace{{Relation: "at", ID: "seoul-station"}}}
	if _, err := c.Publish(t.Context(), pullGH, photo); err != nil {
		t.Fatalf("Publish() error = %v", err)
	}
	b, _ := stagedContent(t, c, photosDir+"b.json")
	if strings.Contains(b.Content, `"places"`) {
		t.Errorf("b.json = %s, want no places in the photo file", b.Content)
	}
	if saved, ok := stagedContent(t, c, placesFile); !ok || !strings.Contains(saved.Content, `"id": "seoul-station"`) {
		t.Errorf("places-photos/7.json = %q, want the new photo's place", saved.Content)
	}
}

// lensFile is the lenses-photos file of the photo with ID 7, from the Custom
// Lenses plugin's stand-in in kinds_test.go, whose kind holds one value.
const lensFile = dataRoot + "/lenses-photos/7.json"

func TestAPhotoKeyOfOneValue(t *testing.T) {
	const file = photosDir + "DSC0001.json"
	f, c := newFakeGitHub(t)
	f.openPull(prBranch, map[string]string{
		file:                 "{\n  \"id\": 7,\n  \"file\": \"DSC0001.jpg\"\n}\n",
		photosDir + "b.json": "{\n  \"id\": 8\n}\n",
	})
	got, err := c.Update(t.Context(), pullGH, file, "", json.RawMessage(`{"id":7,"file":"DSC0001.jpg","customLens":"ttartisan-50"}`))
	if err != nil {
		t.Fatalf("Update() error = %v", err)
	}
	if strings.Contains(string(got.Data), "customLens") || !got.Changed {
		t.Errorf("Update() = %+v, want the lens left out of the photo and its lens file saved", got)
	}
	if saved, ok := stagedContent(t, c, lensFile); !ok || saved.Content != "{\n  \"id\": 7,\n  \"customLens\": \"ttartisan-50\"\n}\n" {
		t.Errorf("lenses-photos/7.json = %q, want the photo's lens", saved.Content)
	}

	// Each photo is answered with its lens, or null without a file.
	flight, err := c.InFlight(t.Context(), pullGH)
	if err != nil {
		t.Fatalf("InFlight() error = %v", err)
	}
	for _, file := range flight.Files {
		want := map[bool]string{true: `"customLens": "ttartisan-50"`, false: `"customLens": null`}[strings.HasSuffix(file.Path, "DSC0001.json")]
		if !strings.Contains(string(file.Data), want) {
			t.Errorf("InFlight() %s = %s, want %s", file.Path, file.Data, want)
		}
	}

	// null removes the file.
	if _, err := c.Update(t.Context(), pullGH, file, "", json.RawMessage(`{"id":7,"file":"DSC0001.jpg","customLens":null}`)); err != nil {
		t.Fatalf("Update() with no lens error = %v", err)
	}
	if _, ok := stagedContent(t, c, lensFile); ok {
		t.Error("lenses-photos/7.json is still there, want it removed with the photo's lens")
	}
}

func TestPublishSavesTheNewPhotosOtherPhotoKeys(t *testing.T) {
	f, c := newFakeGitHub(t)
	f.openPull(prBranch, map[string]string{photosDir + "a.json": "{\n  \"id\": 6\n}\n"})
	photo := Photo{Name: "b", File: "b.jpg", PhotoKeys: map[string]json.RawMessage{"customLens": json.RawMessage(`"ttartisan-50"`)}}
	if _, err := c.Publish(t.Context(), pullGH, photo); err != nil {
		t.Fatalf("Publish() error = %v", err)
	}
	b, _ := stagedContent(t, c, photosDir+"b.json")
	if strings.Contains(b.Content, "customLens") {
		t.Errorf("b.json = %s, want no customLens in the photo file", b.Content)
	}
	if saved, ok := stagedContent(t, c, lensFile); !ok || !strings.Contains(saved.Content, `"customLens": "ttartisan-50"`) {
		t.Errorf("lenses-photos/7.json = %q, want the new photo's lens", saved.Content)
	}
}

// A local edit of a photo key at Commit goes to the kind's file, not the
// photo file, as a page's save of it does.
func TestCommitEditsAPhotoKeyInItsOwnFile(t *testing.T) {
	const file = photosDir + "DSC0001.json"
	photo := "{\n  \"id\": 7,\n  \"title\": \"A\"\n}\n"
	f, c := newFakeGitHub(t)
	f.openPull(prBranch, with(emptyLists, map[string]string{file: photo}))
	edits := []FieldEdit{{Path: file, Fields: map[string]json.RawMessage{
		"customLens": json.RawMessage(`"ttartisan-50"`),
		"title":      json.RawMessage(`"B"`),
	}}}
	if _, err := c.CommitCombined(t.Context(), pullGH, edits); err != nil {
		t.Fatalf("CommitCombined() error = %v", err)
	}
	tree := f.committedTree()
	if got := tree[file]; got != strings.Replace(photo, `"A"`, `"B"`, 1) {
		t.Errorf("committed photo = %q, want its title changed and no customLens", got)
	}
	if got := tree[lensFile]; got != "{\n  \"id\": 7,\n  \"customLens\": \"ttartisan-50\"\n}\n" {
		t.Errorf("committed lenses-photos/7.json = %q, want the photo's lens", got)
	}
	if !strings.Contains(tree[dataRoot+"/lenses-photos/LENSESPHOTOS.json"], "ttartisan-50") {
		t.Errorf("LENSESPHOTOS.json = %q, want the lens combined in", tree[dataRoot+"/lenses-photos/LENSESPHOTOS.json"])
	}
}
