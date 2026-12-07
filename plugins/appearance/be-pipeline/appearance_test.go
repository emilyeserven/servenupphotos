package appearance

import (
	"net/http"
	"slices"
	"strings"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin/plugintest"
)

const look = `{"font":"serif","radius":"small","light":{"background":" #F6F1E7","text":"#2b2620","accent":"#8a4b2a"},"dark":{"background":"#1c1a17","text":"#ede6d8","accent":"#d9a066"}}`

// with is look with one more field, given as JSON.
func with(field, value string) string {
	return strings.TrimSuffix(look, "}") + `,"` + field + `":` + value + "}"
}

// withMainViews is look with its main features set to the JSON list.
func withMainViews(list string) string { return with("mainViews", list) }

func TestKindIsInTheScriptsList(t *testing.T) {
	plugintest.CheckKindsListed(t, ID, Kind)
}

func send(t *testing.T, data *plugintest.Data, method, path, body string) int {
	t.Helper()
	add := func(r *plugin.Router) { entryRoutes(data).Add(r) }
	return plugintest.Send(t, ID, add, method, path, body).Code
}

func TestSaveKeepsTheLookWithItsColorsTidied(t *testing.T) {
	data := &plugintest.Data{}
	if code := send(t, data, http.MethodPut, "/appearance/site", look); code != http.StatusOK {
		t.Fatalf("PUT /appearance/site = %d, want 200", code)
	}
	saved, ok := data.Entry.(Appearance)
	if !ok || data.Folder != "appearance" || data.ID != "site" {
		t.Fatalf("saved %s/%s %+v, want appearance/site", data.Folder, data.ID, data.Entry)
	}
	if saved.ID != "site" || saved.Font != "serif" || saved.Light.Background != "#f6f1e7" {
		t.Errorf("saved %+v, want the ID set and the background trimmed and lowercased", saved)
	}
}

func TestSaveRefusesWhatThePortfolioCantDraw(t *testing.T) {
	cases := map[string]struct{ path, body string }{
		"another ID":            {"/appearance/other", look},
		"unknown font":          {"/appearance/site", strings.Replace(look, "serif", "comic", 1)},
		"unknown radius":        {"/appearance/site", strings.Replace(look, "small", "huge", 1)},
		"a named color":         {"/appearance/site", strings.Replace(look, "#2b2620", "red", 1)},
		"css in a color":        {"/appearance/site", strings.Replace(look, "#d9a066", "#fff;}body{display:none", 1)},
		"a view by name":        {"/appearance/site", withMainViews(`["Map"]`)},
		"a view twice":          {"/appearance/site", withMainViews(`["/map","/map"]`)},
		"a long name":           {"/appearance/site", with("siteName", `"`+strings.Repeat("a", 81)+`"`)},
		"a script logo":         {"/appearance/site", with("logo", `{"url":"javascript:alert(1)","width":10,"height":10}`)},
		"a quoted logo":         {"/appearance/site", with("logo", `{"url":"https://cdn.example/a.png\" onload=\"x","width":10,"height":10}`)},
		"a sizeless logo":       {"/appearance/site", with("logo", `{"url":"https://cdn.example/a.png","width":0,"height":10}`)},
		"css in a font name":    {"/appearance/site", with("googleFonts", `{"body":"Lobster;}body{display:none"}`)},
		"a link in a font name": {"/appearance/site", with("googleFonts", `{"heading":"Lobster&family=Evil"}`)},
		"an unknown tile place": {"/appearance/site", with("homepage", `{"tiles":"sideways"}`)},
	}
	for name, c := range cases {
		data := &plugintest.Data{}
		if code := send(t, data, http.MethodPut, c.path, c.body); code != http.StatusBadRequest {
			t.Errorf("%s: PUT %s = %d, want 400", name, c.path, code)
		}
		if data.Entry != nil {
			t.Errorf("%s: saved %+v, want nothing saved", name, data.Entry)
		}
	}
}

func TestSaveKeepsThePickedMainFeaturesInOrder(t *testing.T) {
	cases := map[string]struct {
		body string
		want *[]string
	}{
		"none picked yet": {look, nil},
		"two picked":      {withMainViews(`["/grid"," /albums"]`), &[]string{"/grid", "/albums"}},
		"none main":       {withMainViews(`[]`), &[]string{}},
	}
	for name, c := range cases {
		data := &plugintest.Data{}
		if code := send(t, data, http.MethodPut, "/appearance/site", c.body); code != http.StatusOK {
			t.Fatalf("%s: PUT /appearance/site = %d, want 200", name, code)
		}
		got := data.Entry.(Appearance).MainViews
		if (got == nil) != (c.want == nil) || (got != nil && !slices.Equal(*got, *c.want)) {
			t.Errorf("%s: saved main features %v, want %v", name, got, c.want)
		}
	}
}

func TestSaveKeepsTheSiteNameLogoAndHomepageLayout(t *testing.T) {
	data := &plugintest.Data{}
	body := with("siteName", `" Atelier Nord "`)
	body = strings.TrimSuffix(body, "}") + `,"logo":{"url":"https://cdn.example/appearance/originals/a-logo.png","width":640,"height":200},"homepage":{"photoName":"off","align":"left"}}`
	if code := send(t, data, http.MethodPut, "/appearance/site", body); code != http.StatusOK {
		t.Fatalf("PUT /appearance/site = %d, want 200", code)
	}
	saved := data.Entry.(Appearance)
	if saved.SiteName != "Atelier Nord" {
		t.Errorf("saved the name %q, want it trimmed", saved.SiteName)
	}
	if saved.Logo == nil || saved.Logo.Width != 640 || saved.Homepage == nil || *saved.Homepage != (Homepage{PhotoName: "off", Align: "left"}) {
		t.Errorf("saved logo %+v and homepage %+v, want both kept as sent", saved.Logo, saved.Homepage)
	}
}

func TestALookWithoutSitePartsKeepsThemOut(t *testing.T) {
	data := &plugintest.Data{}
	send(t, data, http.MethodPut, "/appearance/site", look)
	saved := data.Entry.(Appearance)
	if saved.SiteName != "" || saved.Logo != nil || saved.Homepage != nil {
		t.Errorf("saved %+v, want no site name, logo or homepage layout", saved)
	}
}

func TestSaveTidiesGoogleFontNamesAndDropsAnEmptyPair(t *testing.T) {
	data := &plugintest.Data{}
	send(t, data, http.MethodPut, "/appearance/site", with("googleFonts", `{"body":"  Playfair   Display ","heading":""}`))
	got := data.Entry.(Appearance).GoogleFonts
	if got == nil || *got != (GoogleFonts{Body: "Playfair Display"}) {
		t.Errorf("saved Google Fonts %+v, want Playfair Display for the text alone", got)
	}
	send(t, data, http.MethodPut, "/appearance/site", with("googleFonts", `{"body":" ","heading":""}`))
	if got := data.Entry.(Appearance).GoogleFonts; got != nil {
		t.Errorf("saved Google Fonts %+v, want none for an empty pair", got)
	}
}
