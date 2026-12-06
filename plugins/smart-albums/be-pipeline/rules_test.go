package smartalbums

import (
	"encoding/json"
	"net/http"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin/plugintest"
)

// status sends body to method /smart-albums/<id> with data as the plugin's saves, answering the
// status code.
func status(t *testing.T, data *plugintest.Data, method, id, body string) int {
	t.Helper()
	add := func(r *plugin.Router) { addRoutes(r, plugin.Services{Data: data}) }
	return plugintest.Send(t, ID, add, method, "/smart-albums/"+id, body).Code
}

func TestRulesAreSavedUnderTheAlbumsID(t *testing.T) {
	data := &plugintest.Data{}
	code := status(t, data, http.MethodPut, "night", `{"id":"other","rules":{"tag":"night","place":["kyoto","nara"],"iso":"100-800"}}`)
	got, _ := json.Marshal(data.Entry)
	want := `{"id":"night","rules":{"iso":"100-800","place":["kyoto","nara"],"tag":"night"}}`
	if code != http.StatusOK || data.Folder+"/"+data.ID != "smart-albums/night" || string(got) != want {
		t.Fatalf("PUT: %d, %s/%s %s; want 200, smart-albums/night %s", code, data.Folder, data.ID, got, want)
	}
	if code := status(t, data, http.MethodDelete, "night", ""); code != http.StatusOK || !data.Deleted {
		t.Errorf("DELETE: %d, removed %v; want 200 and the file removed", code, data.Deleted)
	}
}

func TestRulesThatArentFiltersAreRefused(t *testing.T) {
	for name, c := range map[string]struct{ id, body string }{
		"unknown filter":  {"night", `{"rules":{"sort":"oldest"}}`},
		"empty text":      {"night", `{"rules":{"tag":""}}`},
		"object":          {"night", `{"rules":{"tag":{"a":1}}}`},
		"empty list":      {"night", `{"rules":{"place":[]}}`},
		"no rules":        {"night", `{"rules":{}}`},
		"not an album ID": {"Night%20Photos", `{"rules":{"tag":"night"}}`},
	} {
		data := &plugintest.Data{}
		if code := status(t, data, http.MethodPut, c.id, c.body); code != http.StatusBadRequest || data.ID != "" {
			t.Errorf("%s: %d, saved %q; want 400 and nothing saved", name, code, data.ID)
		}
	}
}

func TestKindIsInTheScriptsList(t *testing.T) {
	plugintest.CheckKindsListed(t, ID, Kind)
}
