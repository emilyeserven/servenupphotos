package compare

import (
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin/plugintest"
)

// Two perceptual hashes 2 bits apart, as near duplicates have, and one far
// from both.
const (
	hashA     = "f0f0f0f0f0f0f0f0"
	hashANear = "f0f0f0f0f0f0f0f3"
	hashFar   = "0f0f0f0f0f0f0f0f"
)

// photoJSON is a photo file with id, file name and, unless empty, hash.
func photoJSON(id int, file, hash string) json.RawMessage {
	fields := map[string]any{"id": id, "title": nil, "file": file}
	if hash != "" {
		fields["perceptualHash"] = hash
	}
	b, _ := json.Marshal(fields)
	return b
}

// groupJSON is a compare group file.
func groupJSON(g Group) json.RawMessage {
	b, _ := json.Marshal(g)
	return b
}

// lostOn is an Unselected entry for photo id, with what's left of it in R2.
func lostOn(id int, winners ...int) Unselected {
	return Unselected{ID: id, Winners: winners, Date: "2026-12-05", Images: "kept"}
}

// serve answers method path with body on the plugin's routes over data.
func serve(t *testing.T, data plugin.Data, method, path, body string) *httptest.ResponseRecorder {
	t.Helper()
	routes := http.NewServeMux()
	on := func() bool { return true }
	(&server{data: data}).addRoutes(plugin.NewRouter(routes, ID, on))
	req := httptest.NewRequestWithContext(t.Context(), method, path, strings.NewReader(body))
	answer := httptest.NewRecorder()
	routes.ServeHTTP(answer, req)
	return answer
}

func TestValid(t *testing.T) {
	g, problem := valid(Group{ID: "lanterns", Name: "  Lanterns ", Photos: []int{3, 4}, Winners: []int{3}})
	if problem != "" || g.Name != "Lanterns" || g.Unselected == nil {
		t.Errorf("valid() = %+v, %q; want the name trimmed and every list []", g, problem)
	}
	for _, bad := range []Group{
		{ID: "Lanterns", Name: "Lanterns"},
		{ID: "lanterns", Name: " "},
		{ID: "lanterns", Name: strings.Repeat("a", maxName+1)},
		{ID: "lanterns", Name: "L", Photos: []int{3, 3}},
		{ID: "lanterns", Name: "L", Photos: []int{3}, Winners: []int{4}},
		{ID: "lanterns", Name: "L", Photos: []int{3}, Unselected: []Unselected{lostOn(3)}},
		{ID: "lanterns", Name: "L", Unselected: []Unselected{lostOn(5), lostOn(5)}},
		{ID: "lanterns", Name: "L", Unselected: []Unselected{{ID: 5, Date: "Dec 5", Images: "kept"}}},
		{ID: "lanterns", Name: "L", Unselected: []Unselected{{ID: 5, Date: "2026-12-05", Images: "gone"}}},
	} {
		if _, problem := valid(bad); problem == "" {
			t.Errorf("valid(%+v) passed, want a problem", bad)
		}
	}
}

func TestNewID(t *testing.T) {
	taken := map[string]bool{"lantern-street": true}
	for name, want := range map[string]string{
		"Lantern Street": "lantern-street-2",
		"Boats @ Pier!":  "boats-pier",
		"   ":            "group",
		"Ōsaka 大阪 Night": "saka-night",
	} {
		if got := newID(name, taken); got != want {
			t.Errorf("newID(%q) = %q, want %q", name, got, want)
		}
	}
}

func TestWithoutPhoto(t *testing.T) {
	gone := plugin.DeletedPhoto{ID: 2}
	group := groupJSON(Group{ID: "l", Name: "L", Photos: []int{1, 2}, Winners: []int{2}, Unselected: []Unselected{lostOn(3, 1, 2), lostOn(2)}})
	cleaned, changed := withoutPhoto(group, gone)
	g, ok := cleaned.(Group)
	if !changed || !ok || fmt.Sprint(g.Photos, g.Winners, len(g.Unselected), g.Unselected[0].Winners) != "[1] [] 1 [1]" {
		t.Errorf("withoutPhoto() = %+v, %v; want 2 taken out of every list", cleaned, changed)
	}
	if cleaned, changed := withoutPhoto(groupJSON(Group{ID: "l", Name: "L", Photos: []int{2}}), gone); !changed || cleaned != nil {
		t.Errorf("withoutPhoto(its last photo) = %+v, %v; want the group removed", cleaned, changed)
	}
	if _, changed := withoutPhoto(groupJSON(Group{ID: "b", Name: "B", Photos: []int{4}}), gone); changed {
		t.Error("withoutPhoto(another group) changed it, want it left")
	}
}

func TestHidesPhoto(t *testing.T) {
	got := hidesPhoto(groupJSON(Group{ID: "b", Name: "B", Photos: []int{4}, Unselected: []Unselected{lostOn(5), lostOn(6)}}))
	if fmt.Sprint(got) != "[5 6]" {
		t.Errorf("hidesPhoto() = %v, want the photos that lost: [5 6]", got)
	}
}

func TestSaveGroups(t *testing.T) {
	data := &plugintest.Data{}
	body := `{"groups":[{"id":"lanterns","name":"Lanterns","photos":[3],"winners":[3]}],"removed":["boats"]}`
	rec := serve(t, data, http.MethodPut, "/compare/groups", body)
	if rec.Code != http.StatusOK || data.Folder != ID || len(data.Saved) != 2 || data.Saved["boats"] != nil {
		t.Fatalf("PUT /compare/groups = %d %s, saved %v; want lanterns saved and boats removed", rec.Code, rec.Body, data.Saved)
	}
	for name, bad := range map[string]string{
		"nothing":        `{"groups":[]}`,
		"a bad group":    `{"groups":[{"id":"x","name":""}]}`,
		"a photo twice":  `{"groups":[{"id":"a","name":"A","photos":[1]},{"id":"b","name":"B","photos":[1]}]}`,
		"saved+removed":  `{"groups":[{"id":"a","name":"A"}],"removed":["a"]}`,
		"a bad removal":  `{"removed":["../x"]}`,
		"the same group": `{"groups":[{"id":"a","name":"A"},{"id":"a","name":"A"}]}`,
	} {
		if rec := serve(t, data, http.MethodPut, "/compare/groups", bad); rec.Code != http.StatusBadRequest {
			t.Errorf("PUT with %s = %d, want 400", name, rec.Code)
		}
	}
}

func TestFindNearDuplicates(t *testing.T) {
	data := &plugintest.Data{
		PhotoFiles: []json.RawMessage{
			photoJSON(1, "A.jpg", hashA),
			photoJSON(2, "B.jpg", hashANear),
			photoJSON(3, "C.jpg", hashFar),
			photoJSON(4, "D.jpg", hashFar),
			photoJSON(5, "U.jpg", hashA),
			photoJSON(6, "E.jpg", ""),
		},
		Files: []json.RawMessage{
			groupJSON(Group{ID: "lanterns", Name: "Lanterns", Photos: []int{3}}),
			groupJSON(Group{ID: "doors", Name: "Doors", Unselected: []Unselected{lostOn(5)}}),
		},
	}
	rec := serve(t, data, http.MethodPost, "/compare/near-duplicates", `{}`)
	if rec.Code != http.StatusOK {
		t.Fatalf("POST = %d %s", rec.Code, rec.Body)
	}
	var got struct {
		Photos int              `json:"photos"`
		Groups []NearDuplicates `json:"groups"`
	}
	_ = json.Unmarshal(rec.Body.Bytes(), &got)
	want := `[{near-duplicates-of-a-jpg Near duplicates of A.jpg [1 2]} {lanterns Lanterns [3 4]}]`
	if got.Photos != 5 || fmt.Sprint(got.Groups) != want {
		t.Errorf("answer = %+v, want 5 photos and %s", got, want)
	}
	lanterns, ok := data.Saved["lanterns"].(Group)
	if len(data.Saved) != 2 || !ok || fmt.Sprint(lanterns.Photos) != "[3 4]" || data.Saved["near-duplicates-of-a-jpg"] == nil {
		t.Errorf("saved %+v, want 4 added to Lanterns and a new group for 1 and 2", data.Saved)
	}
}

func TestGroupNewPhoto(t *testing.T) {
	newPhoto := photoJSON(9, "N.jpg", hashANear)
	data := &plugintest.Data{
		PhotoFiles: []json.RawMessage{photoJSON(1, "A.jpg", hashA), photoJSON(3, "C.jpg", hashFar), newPhoto},
	}
	got, err := (&server{data: data}).groupNewPhoto(t.Context(), newPhoto)
	found, ok := got.(map[string]any)
	if err != nil || !ok || found["group"] != "Near duplicates of A.jpg" || fmt.Sprint(found["photos"]) != "[1]" {
		t.Fatalf("groupNewPhoto() = %+v, %v; want it grouped with 1", got, err)
	}
	g, ok := data.Saved["near-duplicates-of-a-jpg"].(Group)
	if len(data.Saved) != 1 || !ok || fmt.Sprint(g.Photos) != "[1 9]" {
		t.Errorf("saved %+v, want one new group of 1 and 9", data.Saved)
	}
	alone := photoJSON(10, "Z.jpg", "00000000ffffffff")
	if got, err := (&server{data: &plugintest.Data{PhotoFiles: data.PhotoFiles}}).groupNewPhoto(t.Context(), alone); got != nil || err != nil {
		t.Errorf("groupNewPhoto(unlike any) = %+v, %v; want nothing", got, err)
	}
}

func TestKindIsListedForTheWorkflow(t *testing.T) {
	raw, err := os.ReadFile("../../../scripts/data-kinds.json")
	if err != nil {
		t.Fatal(err)
	}
	var kinds []map[string]string
	if err := json.Unmarshal(raw, &kinds); err != nil {
		t.Fatal(err)
	}
	for _, k := range kinds {
		if k["plugin"] == ID && k["folder"] == Kind.Folder && k["all"] == Kind.AllFile {
			return
		}
	}
	t.Errorf("scripts/data-kinds.json doesn't list %s/%s for the %s plugin", Kind.Folder, Kind.AllFile, ID)
}
