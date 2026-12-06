package places

import (
	"net/http"
	"net/http/httptest"
	"slices"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin/plugintest"
)

// dir is where the test photos' files are.
const dir = "data/photos/"

// send sends body to path on the plugin's routes, answered with groups and
// places.
func send(t *testing.T, groups *plugintest.PhotoGroups, places *plugintest.Places, path, body string) *httptest.ResponseRecorder {
	t.Helper()
	add := func(r *plugin.Router) { addRoutes(r, plugin.Services{PhotoGroups: groups, Places: places}) }
	return plugintest.Send(t, ID, add, http.MethodPost, path, body)
}

func TestPickCountsPhotosWithoutPlaces(t *testing.T) {
	groups := &plugintest.PhotoGroups{
		Photos: plugintest.Scan(dir, map[string]string{
			"a": `{"id":1}`,
			"b": `{"id":2,"places":[{"relation":"in","id":"gwangjang-market"}]}`,
			// An empty row isn't a place.
			"c": `{"id":3,"places":[{"relation":"","id":""}]}`,
			"d": `{"id":4}`,
		}),
		Picked: plugin.Pick{Photos: []plugin.PickedPhoto{{Name: "c"}}},
	}
	// b has a place, so remembering it changes nothing.
	body := `{"skip":["data/photos/d.json"],"count":3,"noPlaceFound":["data/photos/a.json","data/photos/b.json"]}`
	rec := send(t, groups, nil, "/places/bulk-places/pick", body)
	got := plugintest.Answer[Pick](t, rec)
	if got.PhotoFiles != 4 || got.Unplaced != 2 || got.NoPlaceFound != 1 || len(got.Photos) != 1 {
		t.Errorf("pick = %+v, want 2 unplaced and 1 with no place found of 4 photo files, and c picked", got)
	}
	wantSkip := []string{dir + "d.json", dir + "a.json", dir + "b.json"}
	if groups.PickFolder != "places" || groups.PickOptions.Count != 3 || !slices.Equal(groups.PickOptions.Skip, wantSkip) {
		t.Errorf("picked by %q with %+v, want by places, 3 photos, skipping the shown and remembered ones", groups.PickFolder, groups.PickOptions)
	}

	groups.Picked = plugin.Pick{}
	if rec := send(t, groups, nil, "/places/bulk-places/pick", `{}`); rec.Code != http.StatusNotFound {
		t.Errorf("pick with nothing left = %d, want 404", rec.Code)
	}
}

func TestPhotosByName(t *testing.T) {
	groups := &plugintest.PhotoGroups{Photos: plugintest.Scan(dir, map[string]string{"a": `{"city":"Kyoto"}`, "b": `{}`})}
	rec := send(t, groups, nil, "/places/photos-by-name", `{"names":["b","a","b","","zzz"]}`)
	got := plugintest.Answer[PhotosByName](t, rec)
	if len(got.Photos) != 2 || got.Photos[0].Name != "b" || got.Photos[1].Name != "a" || string(got.Photos[1].Data) != `{"city":"Kyoto"}` {
		t.Errorf("Photos = %+v, want b then a, each once, with their data", got.Photos)
	}
	if !slices.Equal(got.Unknown, []string{"zzz"}) {
		t.Errorf("Unknown = %v, want zzz", got.Unknown)
	}
}

func TestSavesGoToTheHost(t *testing.T) {
	places := &plugintest.Places{}
	body := `{"newPlaces":[],"photos":[{"path":"data/photos/a.json","places":[{"relation":"in","id":"gwangjang-market"}]}]}`
	if rec := send(t, nil, places, "/places/bulk-places", body); rec.Code != http.StatusOK || string(places.Given) != body {
		t.Errorf("bulk places save = %d, handed on %s; want 200 and the body as sent", rec.Code, places.Given)
	}
	if rec := send(t, nil, places, "/places/location-names/preview", ""); rec.Code != http.StatusOK || !places.Listed {
		t.Errorf("location names preview = %d, listed %v; want 200 and only a list", rec.Code, places.Listed)
	}
	if rec := send(t, nil, places, "/places/location-names", ""); rec.Code != http.StatusOK || !places.Applied {
		t.Errorf("location names save = %d, applied %v; want 200 and the names applied", rec.Code, places.Applied)
	}
}
