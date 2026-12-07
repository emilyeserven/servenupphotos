package appearance

import (
	"encoding/json"
	"slices"
	"strings"
	"testing"
)

const look = `{"font":"serif","radius":"small","light":{"background":" #F6F1E7","text":"#2b2620","accent":"#8a4b2a"},"dark":{"background":"#1c1a17","text":"#ede6d8","accent":"#d9a066"}}`

// with is look with one more field, given as JSON.
func with(field, value string) string {
	return strings.TrimSuffix(look, "}") + `,"` + field + `":` + value + "}"
}

// withMainViews is look with its main features set to the JSON list.
func withMainViews(list string) string { return with("mainViews", list) }

// save is what Valid makes of the body sent for the look named id: the look to keep, and whether
// it's kept at all.
func save(t *testing.T, id, body string) (Appearance, bool) {
	t.Helper()
	var sent Appearance
	if err := json.Unmarshal([]byte(body), &sent); err != nil {
		t.Fatalf("the body isn't a look: %v", err)
	}
	kept, problem := Valid(sent, id)
	return kept, problem == ""
}

// saved is the look kept from a body Valid must accept.
func saved(t *testing.T, body string) Appearance {
	t.Helper()
	kept, ok := save(t, FileID, body)
	if !ok {
		t.Fatalf("the look %s was refused, want it kept", body)
	}
	return kept
}

func TestSaveKeepsTheLookWithItsColorsTidied(t *testing.T) {
	kept := saved(t, look)
	if kept.ID != "site" || kept.Font != "serif" || kept.Light.Background != "#f6f1e7" {
		t.Errorf("kept %+v, want the ID set and the background trimmed and lowercased", kept)
	}
}

func TestSaveRefusesWhatThePortfolioCantDraw(t *testing.T) {
	cases := map[string]struct{ id, body string }{
		"another ID":            {"other", look},
		"unknown font":          {"site", strings.Replace(look, "serif", "comic", 1)},
		"unknown heading font":  {"site", with("headingFont", `"comic"`)},
		"unknown radius":        {"site", strings.Replace(look, "small", "huge", 1)},
		"a named color":         {"site", strings.Replace(look, "#2b2620", "red", 1)},
		"css in a color":        {"site", strings.Replace(look, "#d9a066", "#fff;}body{display:none", 1)},
		"a view by name":        {"site", withMainViews(`["Map"]`)},
		"a view twice":          {"site", withMainViews(`["/map","/map"]`)},
		"a long name":           {"site", with("siteName", `"`+strings.Repeat("a", 81)+`"`)},
		"a script logo":         {"site", with("logo", `{"url":"javascript:alert(1)","width":10,"height":10}`)},
		"a quoted logo":         {"site", with("logo", `{"url":"https://cdn.example/a.png\" onload=\"x","width":10,"height":10}`)},
		"a sizeless logo":       {"site", with("logo", `{"url":"https://cdn.example/a.png","width":0,"height":10}`)},
		"css in a font name":    {"site", with("googleFonts", `{"body":"Lobster;}body{display:none"}`)},
		"a link in a font name": {"site", with("googleFonts", `{"heading":"Lobster&family=Evil"}`)},
		"an unknown tile place": {"site", with("homepage", `{"tiles":"sideways"}`)},
	}
	for name, c := range cases {
		if kept, ok := save(t, c.id, c.body); ok {
			t.Errorf("%s: kept %+v, want it refused", name, kept)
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
		got := saved(t, c.body).MainViews
		if (got == nil) != (c.want == nil) || (got != nil && !slices.Equal(*got, *c.want)) {
			t.Errorf("%s: saved main features %v, want %v", name, got, c.want)
		}
	}
}

func TestSaveKeepsTheSiteNameLogoAndHomepageLayout(t *testing.T) {
	body := with("siteName", `" Atelier Nord "`)
	body = strings.TrimSuffix(body, "}") + `,"logo":{"url":"https://cdn.example/appearance/originals/a-logo.png","width":640,"height":200},"homepage":{"photoName":"off","align":"left"}}`
	saved := saved(t, body)
	if saved.SiteName != "Atelier Nord" {
		t.Errorf("saved the name %q, want it trimmed", saved.SiteName)
	}
	if saved.Logo == nil || saved.Logo.Width != 640 || saved.Homepage == nil || *saved.Homepage != (Homepage{PhotoName: "off", Align: "left"}) {
		t.Errorf("saved logo %+v and homepage %+v, want both kept as sent", saved.Logo, saved.Homepage)
	}
}

func TestSaveKeepsTheHeadingsOwnFont(t *testing.T) {
	if got := saved(t, with("headingFont", `"mono"`)).HeadingFont; got != "mono" {
		t.Errorf("kept the heading font %q, want mono", got)
	}
}

func TestALookWithoutSitePartsKeepsThemOut(t *testing.T) {
	saved := saved(t, look)
	if saved.SiteName != "" || saved.Logo != nil || saved.Homepage != nil {
		t.Errorf("saved %+v, want no site name, logo or homepage layout", saved)
	}
}

func TestSaveTidiesGoogleFontNamesAndDropsAnEmptyPair(t *testing.T) {
	got := saved(t, with("googleFonts", `{"body":"  Playfair   Display ","heading":""}`)).GoogleFonts
	if got == nil || *got != (GoogleFonts{Body: "Playfair Display"}) {
		t.Errorf("saved Google Fonts %+v, want Playfair Display for the text alone", got)
	}
	if got := saved(t, with("googleFonts", `{"body":" ","heading":""}`)).GoogleFonts; got != nil {
		t.Errorf("saved Google Fonts %+v, want none for an empty pair", got)
	}
}
