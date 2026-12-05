package metadatagroups

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin/plugintest"
)

// request sends body to method /metadata-groups/<id> on the plugin's routes with data,
// answering its recorder.
func request(t *testing.T, data plugin.Data, method, id, body string) *httptest.ResponseRecorder {
	t.Helper()
	return plugintest.Serve(t, ID, (&server{data: data}).addRoutes, method, "/metadata-groups/"+id, body)
}

func ref(f float64) *float64 { return &f }

func TestSave(t *testing.T) {
	data := &plugintest.Data{}
	rec := request(t, data, http.MethodPut, "wide-angle", `{"name":" Wide angle ","field":"focalLength","values":[10, 11 ,10,4.5]}`)
	if rec.Code != http.StatusOK || data.Folder != "metadata-groups" || data.ID != "wide-angle" {
		t.Fatalf("status %d (%s), saved %s/%s; want 200 and metadata-groups/wide-angle", rec.Code, rec.Body, data.Folder, data.ID)
	}
	saved, _ := json.Marshal(data.Entry)
	want := `{"id":"wide-angle","name":"Wide angle","description":"","field":"focalLength","parent":"","order":0,"values":[10,11,4.5]}`
	if string(saved) != want {
		t.Errorf("saved %s, want %s", saved, want)
	}
	if rec := request(t, data, http.MethodDelete, "wide-angle", ""); rec.Code != http.StatusOK || !data.Deleted {
		t.Errorf("DELETE: status %d, deleted %v", rec.Code, data.Deleted)
	}
}

func TestSaveRefusesABadGroup(t *testing.T) {
	tests := []struct {
		name  string
		group Group
	}{
		{"no name", Group{ID: "a", Field: "lens"}},
		{"unknown field", Group{ID: "a", Name: "A", Field: "title"}},
		{"bad ID", Group{ID: "A B", Name: "A", Field: "lens"}},
		{"bad parent ID", Group{ID: "a", Name: "A", Field: "lens", Parent: "B C"}},
		{"value not a string or number", Group{ID: "a", Name: "A", Field: "lens", Values: []json.RawMessage{json.RawMessage("[1]")}}},
		{"range on a lens group", Group{ID: "a", Name: "A", Field: "lens", Range: &Range{Min: ref(1), Max: ref(2)}}},
		{"range backwards", Group{ID: "a", Name: "A", Field: "iso", Range: &Range{Min: ref(800), Max: ref(100)}}},
		{"range with no ends", Group{ID: "a", Name: "A", Field: "iso", Range: &Range{}}},
		{"order below 0", Group{ID: "a", Name: "A", Field: "lens", Order: -1}},
	}
	for _, tt := range tests {
		if _, problem := valid(tt.group); problem == "" || !strings.HasSuffix(problem, ".") {
			t.Errorf("%s: valid() problem = %q, want a sentence saying what's wrong", tt.name, problem)
		}
	}
	// An open range is fine.
	if _, problem := valid(Group{ID: "high", Name: "High ISO", Field: "iso", Range: &Range{Min: ref(12800)}}); problem != "" {
		t.Errorf("open range: valid() problem = %q", problem)
	}
	if rec := request(t, &plugintest.Data{}, http.MethodPut, "a", `{"field":"lens"}`); rec.Code != http.StatusBadRequest {
		t.Errorf("PUT with no name: status %d, want 400", rec.Code)
	}
}

// groups is each of entries as JSON.
func groups(entries ...string) []json.RawMessage {
	out := make([]json.RawMessage, len(entries))
	for i, e := range entries {
		out[i] = json.RawMessage(e)
	}
	return out
}

func TestClash(t *testing.T) {
	others := groups(
		`{"id":"canon","name":"Canon","field":"lens","parent":""}`,
		`{"id":"kit","name":"Kit","field":"lens","parent":"canon"}`,
	)
	tests := []struct {
		name, group string
		refused     bool
	}{
		{"name taken in the field", `{"id":"other","name":"canon","field":"lens"}`, true},
		{"same name in another field", `{"id":"other","name":"Canon","field":"camera"}`, false},
		{"saving itself", `{"id":"canon","name":"Canon","field":"lens"}`, false},
		{"parent missing", `{"id":"a","name":"A","field":"lens","parent":"nope"}`, true},
		{"parent of another field", `{"id":"a","name":"A","field":"camera","parent":"canon"}`, true},
		{"parent is in it", `{"id":"canon","name":"Canon","field":"lens","parent":"kit"}`, true},
		{"parent is fine", `{"id":"a","name":"A","field":"lens","parent":"kit"}`, false},
	}
	for _, tt := range tests {
		if msg := clash(json.RawMessage(tt.group), others); (msg != "") != tt.refused {
			t.Errorf("%s: clash() = %q, want refused %v", tt.name, msg, tt.refused)
		}
	}
	if msg := inUse("canon", others); !strings.Contains(msg, "Kit") {
		t.Errorf("inUse(canon) = %q, want Kit named", msg)
	}
	if msg := inUse("kit", others); msg != "" {
		t.Errorf("inUse(kit) = %q, want none", msg)
	}
}

func TestTakenNames(t *testing.T) {
	got := takenNames(map[string][]json.RawMessage{ID: groups(`{"id":"wide","name":"Wide angle","field":"focalLength"}`)})
	if got["Wide angle"] == "" || len(got) != 1 {
		t.Errorf("takenNames() = %v, want Wide angle", got)
	}
}

// TestKindIsInTheScriptsList checks that scripts/data-kinds.json lists the plugin's kind, for
// the "Combine photo data" workflow and `pnpm photos:local`.
func TestKindIsInTheScriptsList(t *testing.T) {
	b, err := os.ReadFile("../../../scripts/data-kinds.json")
	if err != nil {
		t.Fatal(err)
	}
	var all []struct{ Folder, All, Plugin string }
	if err := json.Unmarshal(b, &all); err != nil {
		t.Fatal(err)
	}
	for _, k := range all {
		if k.Folder == Kind.Folder && k.All == Kind.AllFile && k.Plugin == ID {
			return
		}
	}
	t.Errorf("scripts/data-kinds.json doesn't list %s/%s for the plugin %q", Kind.Folder, Kind.AllFile, ID)
}
