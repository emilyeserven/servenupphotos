package albumlayouts

import (
	"encoding/json"
	"net/http"
	"slices"
	"strings"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin/plugintest"
)

// status is the status code of sending body to method /album-layouts/<id>, with the plugin's
// saves kept in data.
func status(t *testing.T, data *plugintest.Data, method, id, body string) int {
	t.Helper()
	services := plugin.Services{Data: data}
	answer := plugintest.Send(t, ID, func(r *plugin.Router) { addRoutes(r, services) }, method, "/"+ID+"/"+id, body)
	return answer.Code
}

func TestLayoutIsSavedUnderTheAlbumsIDWithItsTextTrimmed(t *testing.T) {
	data := &plugintest.Data{}
	saved := status(t, data, http.MethodPut, "kyoto", `{"id":"other","covers":[3,1],"layout":[{"textAbove":"  Day one ","photos":[1,2]},{"textBelow":"The end"}]}`)
	if saved != http.StatusOK {
		t.Fatalf("PUT answered %d, want 200", saved)
	}
	if path := data.Folder + "/" + data.ID; path != "album-layouts/kyoto" {
		t.Errorf("saved as %s, want album-layouts/kyoto", path)
	}
	file, _ := json.Marshal(data.Entry)
	if want := `{"id":"kyoto","covers":[3,1],"layout":[{"textAbove":"Day one","photos":[1,2],"textBelow":""},{"textAbove":"","photos":[],"textBelow":"The end"}]}`; string(file) != want {
		t.Errorf("saved %s, want %s", file, want)
	}
	removed := status(t, data, http.MethodDelete, "kyoto", "")
	if removed != http.StatusOK || !data.Deleted {
		t.Errorf("DELETE answered %d and removed it: %v; want 200 and true", removed, data.Deleted)
	}
}

func TestAnEmptyLayoutIsSavedAsEmptyLists(t *testing.T) {
	data := &plugintest.Data{}
	status(t, data, http.MethodPut, "kyoto", `{}`)
	if got, _ := json.Marshal(data.Entry); string(got) != `{"id":"kyoto","covers":[],"layout":[]}` {
		t.Errorf("saved %s; want empty lists, not null", got)
	}
}

func TestLayoutsThatBreakTheRulesAreRefused(t *testing.T) {
	long := strings.Repeat("a", maxRowTextChars+1)
	cases := map[string]Layout{
		"six covers":       {Covers: []int{1, 2, 3, 4, 5, 6}},
		"cover not an ID":  {Covers: []int{0}},
		"cover twice":      {Covers: []int{4, 4}},
		"five in a row":    {Layout: []Row{{Photos: []int{1, 2, 3, 4, 5}}}},
		"empty row":        {Layout: []Row{{TextAbove: "  "}}},
		"photo in two":     {Layout: []Row{{Photos: []int{1}}, {Photos: []int{2, 1}}}},
		"text too long":    {Layout: []Row{{TextBelow: long}}},
		"too many rows":    {Layout: slices.Repeat([]Row{{TextAbove: "a"}}, maxRows+1)},
		"negative in rows": {Layout: []Row{{Photos: []int{-2}}}},
	}
	for name, layout := range cases {
		if _, problem := valid(layout, "kyoto"); problem == "" {
			t.Errorf("%s was accepted", name)
		}
	}
	data := &plugintest.Data{}
	if refused := status(t, data, http.MethodPut, "Kyoto%20Trip", `{}`); refused != http.StatusBadRequest || data.ID != "" {
		t.Errorf("an ID that isn't an album's answered %d and saved %q; want 400 and nothing", refused, data.ID)
	}
}

func TestADeletedPhotoIsTakenOutOfTheCoversAndRows(t *testing.T) {
	entry := json.RawMessage(`{"id":"kyoto","covers":[7,2],"layout":[{"textAbove":"","photos":[7],"textBelow":""},{"textAbove":"Hi","photos":[7,3],"textBelow":""}]}`)
	cleaned, changed := withoutPhoto(entry, plugin.DeletedPhoto{ID: 7})
	got, _ := json.Marshal(cleaned)
	want := `{"id":"kyoto","covers":[2],"layout":[{"textAbove":"Hi","photos":[3],"textBelow":""}]}`
	if !changed || string(got) != want {
		t.Errorf("got %s, %v; want %s, true", got, changed, want)
	}
	if _, changed := withoutPhoto(entry, plugin.DeletedPhoto{ID: 9}); changed {
		t.Error("a photo the layout doesn't name changed it")
	}
}

func TestKindIsInTheScriptsList(t *testing.T) {
	plugintest.CheckKindsListed(t, ID, Kind)
}
