package sitespotlight

import (
	"encoding/json"
	"net/http"
	"testing"
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin/plugintest"
)

// day is the date the tests' zone saves happen on.
var day = time.Date(2026, 1, 2, 12, 0, 0, 0, time.UTC)

// setZone sends body to the zone route for zone, with files as the album
// files, and answers the status and the fields it saved by "album key".
func setZone(t *testing.T, files []string, zone, body string) (int, map[string]string) {
	t.Helper()
	data := &plugintest.Data{}
	for _, f := range files {
		data.Files = append(data.Files, json.RawMessage(f))
	}
	albums := &plugintest.Albums{}
	add := func(r *plugin.Router) {
		addRoutes(r, plugin.Services{Data: data, Albums: albums}, func() time.Time { return day })
	}
	rec := plugintest.Send(t, ID, add, http.MethodPut, "/site-spotlight/zones/"+zone, body)
	saved := map[string]string{}
	for _, f := range albums.Fields {
		saved[f.Album+" "+f.Key] = string(f.Value)
	}
	return rec.Code, saved
}

func TestSetZoneMovesItToTheAlbum(t *testing.T) {
	files := []string{`{"id":"korea","spotlightZones":["homepage"]}`, `{"id":"japan"}`}
	code, saved := setZone(t, files, "homepage", `{"album":"japan"}`)
	if code != http.StatusOK {
		t.Fatalf("PUT zones/homepage = %d, want 200", code)
	}
	want := map[string]string{
		"korea spotlightZones":   `[]`,
		"japan spotlightZones":   `["homepage"]`,
		"japan spotlightUpdated": `{"homepage":"2026-01-02"}`,
	}
	if len(saved) != len(want) {
		t.Errorf("saved %v, want %v", saved, want)
	}
	for k, v := range want {
		if saved[k] != v {
			t.Errorf("saved %s = %s, want %s", k, saved[k], v)
		}
	}
}

func TestSetZoneWithoutAnAlbumTakesItOut(t *testing.T) {
	files := []string{`{"id":"japan","spotlightZones":["homepage"],"spotlightUpdated":{"homepage":"2025-05-05"}}`}
	for _, body := range []string{`{"album":null}`, `{"album":""}`, `{}`} {
		code, saved := setZone(t, files, "homepage", body)
		if code != http.StatusOK || len(saved) != 1 || saved["japan spotlightZones"] != `[]` {
			t.Errorf("PUT zones/homepage %s = %d, saved %v; want only japan's zones emptied", body, code, saved)
		}
	}
}

func TestSetZoneCarriesItsOrientationAlong(t *testing.T) {
	files := []string{
		`{"id":"korea","spotlightZones":["grid-header"],"spotlightOrientation":{"grid-header":"none"}}`,
		`{"id":"japan"}`,
	}
	_, saved := setZone(t, files, "grid-header", `{"album":"japan"}`)
	if saved["japan spotlightOrientation"] != `{"grid-header":"none"}` || saved["korea spotlightOrientation"] != `{}` {
		t.Errorf("saved %v, want the orientation moved from korea to japan", saved)
	}

	// Changing only the orientation keeps the zone's date.
	_, saved = setZone(t, files, "grid-header", `{"album":"korea","orientation":"screen"}`)
	if len(saved) != 1 || saved["korea spotlightOrientation"] != `{"grid-header":"screen"}` {
		t.Errorf("saved %v, want only korea's orientation matching the screen", saved)
	}
}

func TestSetZoneRefusesWhatIsNotThere(t *testing.T) {
	files := []string{`{"id":"japan"}`}
	for _, c := range []struct {
		zone, body string
		want       int
	}{
		{"homepage", `{"album":"peru"}`, http.StatusNotFound},
		{"Home%20Page", `{"album":"japan"}`, http.StatusBadRequest},
		{"homepage", `{"album":"japan","orientation":"sideways"}`, http.StatusBadRequest},
	} {
		if code, saved := setZone(t, files, c.zone, c.body); code != c.want || len(saved) != 0 {
			t.Errorf("PUT zones/%s %s = %d, saved %v; want %d and nothing saved", c.zone, c.body, code, saved, c.want)
		}
	}
}
