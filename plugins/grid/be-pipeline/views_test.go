package grid

import (
	"encoding/json"
	"net/http"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin/plugintest"
)

func TestKindIsInTheScriptsList(t *testing.T) {
	plugintest.CheckKindsListed(t, ID, ViewsKind)
}

func TestSaveView(t *testing.T) {
	data := &plugintest.Data{}
	add := func(r *plugin.Router) { addRoutes(r, data) }
	rec := plugintest.Send(t, ID, add, http.MethodPut, "/grid/views/natural", `{"enabled":false}`)
	if rec.Code != http.StatusOK {
		t.Fatalf("PUT /grid/views/natural = %d, want 200: %s", rec.Code, rec.Body)
	}
	if data.Folder != "grid-views" || data.ID != "natural" || data.Entry != (ViewSwitch{ID: "natural"}) {
		t.Errorf("saved %s/%s %+v, want grid-views/natural switched off", data.Folder, data.ID, data.Entry)
	}
	rec = plugintest.Send(t, ID, add, http.MethodPut, "/grid/views/list", `{"enabled":false}`)
	if rec.Code != http.StatusNotFound {
		t.Errorf("PUT /grid/views/list = %d, want 404", rec.Code)
	}
}

func TestViewsAreOnUnlessAFileSaysOtherwise(t *testing.T) {
	data := &plugintest.Data{Files: []json.RawMessage{json.RawMessage(`{"id":"table","enabled":false}`)}}
	rec := plugintest.Send(t, ID, func(r *plugin.Router) { addRoutes(r, data) }, http.MethodGet, "/grid/views", "")
	var got viewsResult
	if err := json.Unmarshal(rec.Body.Bytes(), &got); err != nil {
		t.Fatalf("GET /grid/views answered %s: %v", rec.Body, err)
	}
	want := []ViewSwitch{{"square", true}, {"natural", true}, {"table", false}}
	if len(got.Views) != len(want) {
		t.Fatalf("GET /grid/views = %+v, want %+v", got.Views, want)
	}
	for i := range want {
		if got.Views[i] != want[i] {
			t.Errorf("view %d = %+v, want %+v", i, got.Views[i], want[i])
		}
	}
}
