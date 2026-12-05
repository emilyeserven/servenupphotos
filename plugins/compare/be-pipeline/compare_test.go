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

// markJSON is a compare mark file.
func markJSON(m Mark) json.RawMessage {
	b, _ := json.Marshal(m)
	return b
}

func str(s string) *string { return &s }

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
	m, problem := valid(Mark{ID: 3, Group: str("  Lanterns "), Winner: true})
	if problem != "" || *m.Group != "Lanterns" || !m.Winner {
		t.Errorf("valid() = %+v, %q; want the group trimmed and the winner kept", m, problem)
	}
	m, problem = valid(Mark{ID: 3, Group: str(" "), Winner: true})
	if problem != "" || m.Group != nil || m.Winner {
		t.Errorf("valid() = %+v, %q; want a blank group taken as none, with no winner", m, problem)
	}
	m, problem = valid(Mark{ID: 3, Unselected: &Unselected{Date: "2026-12-05", Images: "small"}})
	if problem != "" || m.Unselected.Winners == nil {
		t.Errorf("valid() = %+v, %q; want winners saved as []", m, problem)
	}
	for _, bad := range []Mark{
		{ID: 0},
		{ID: 1, Group: str(strings.Repeat("a", maxName+1))},
		{ID: 1, Unselected: &Unselected{Date: "Dec 5", Images: "kept"}},
		{ID: 1, Unselected: &Unselected{Date: "2026-12-05", Images: "gone"}},
		{ID: 1, Unselected: &Unselected{Date: "2026-12-05", Images: "kept", Winners: []int{0}}},
	} {
		if _, problem := valid(bad); problem == "" {
			t.Errorf("valid(%+v) passed, want a problem", bad)
		}
	}
}

func TestWithoutPhoto(t *testing.T) {
	gone := plugin.DeletedPhoto{ID: 2}
	own := markJSON(Mark{ID: 2, Group: str("Lanterns"), Winner: true})
	if cleaned, changed := withoutPhoto(own, gone); !changed || !cleaned.(Mark).isEmpty() {
		t.Errorf("withoutPhoto(own file) = %+v, %v; want its marks taken off", cleaned, changed)
	}
	lost := markJSON(Mark{ID: 3, Unselected: &Unselected{Winners: []int{1, 2}, Date: "2026-12-05", Images: "kept"}})
	cleaned, changed := withoutPhoto(lost, gone)
	if !changed || fmt.Sprint(cleaned.(Mark).Unselected.Winners) != "[1]" {
		t.Errorf("withoutPhoto(loser) = %+v, %v; want 2 taken out of its winners", cleaned, changed)
	}
	if _, changed := withoutPhoto(markJSON(Mark{ID: 4, Group: str("Boats")}), gone); changed {
		t.Error("withoutPhoto(another photo's mark) changed it, want it left")
	}
}

func TestHidesPhoto(t *testing.T) {
	if id := hidesPhoto(markJSON(Mark{ID: 5, Unselected: &Unselected{}})); id != 5 {
		t.Errorf("hidesPhoto(unselected) = %d, want 5", id)
	}
	if id := hidesPhoto(markJSON(Mark{ID: 5, Group: str("Boats")})); id != 0 {
		t.Errorf("hidesPhoto(in a group) = %d, want 0", id)
	}
}

func TestSaveMarks(t *testing.T) {
	data := &plugintest.Data{}
	body := `{"marks":[{"id":3,"group":"Lanterns","winner":true,"unselected":null},{"id":4,"group":null,"winner":true,"unselected":null}]}`
	rec := serve(t, data, http.MethodPut, "/compare/marks", body)
	if rec.Code != http.StatusOK || data.Folder != ID || len(data.Saved) != 2 {
		t.Fatalf("PUT /compare/marks = %d %s, saved %v", rec.Code, rec.Body, data.Saved)
	}
	if m := data.Saved["4"].(Mark); m.Winner {
		t.Errorf("4 = %+v, want no winner outside a group", m)
	}
	if rec := serve(t, data, http.MethodPut, "/compare/marks", `{"marks":[]}`); rec.Code != http.StatusBadRequest {
		t.Errorf("PUT with no marks = %d, want 400", rec.Code)
	}
	if rec := serve(t, data, http.MethodPut, "/compare/marks", `{"marks":[{"id":-1}]}`); rec.Code != http.StatusBadRequest {
		t.Errorf("PUT with a bad ID = %d, want 400", rec.Code)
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
			markJSON(Mark{ID: 3, Group: str("Lanterns")}),
			markJSON(Mark{ID: 5, Unselected: &Unselected{Date: "2026-12-05", Images: "deleted"}}),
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
	want := `[{Near duplicates of A.jpg [1 2]} {Lanterns [3 4]}]`
	if got.Photos != 5 || fmt.Sprint(got.Groups) != want {
		t.Errorf("answer = %+v, want 5 photos and %s", got, want)
	}
	if len(data.Saved) != 3 || *data.Saved["4"].(Mark).Group != "Lanterns" || *data.Saved["2"].(Mark).Group != "Near duplicates of A.jpg" {
		t.Errorf("saved %+v, want 1, 2 and 4 put in groups", data.Saved)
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
	if len(data.Saved) != 2 || data.Saved["9"] == nil || data.Saved["1"] == nil {
		t.Errorf("saved %+v, want 1 and 9", data.Saved)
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
