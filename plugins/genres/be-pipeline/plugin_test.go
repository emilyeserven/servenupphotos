package genres

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin/plugintest"
)

func TestKindIsInTheScriptsList(t *testing.T) {
	plugintest.CheckKindListed(t, ID, Kind)
}

func TestRoutesAreTheGenresPlugins(t *testing.T) {
	mux := http.NewServeMux()
	addRoutes(plugin.NewRouter(mux, ID, func() bool { return false }), &plugintest.Data{}, &plugintest.PhotoGroups{})
	rec := httptest.NewRecorder()
	mux.ServeHTTP(rec, httptest.NewRequest(http.MethodPut, "/genres/tree", nil))
	if rec.Code != http.StatusNotFound {
		t.Errorf("PUT /genres/tree with the plugin off = %d, want 404", rec.Code)
	}
}
