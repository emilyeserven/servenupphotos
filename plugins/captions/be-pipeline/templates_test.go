package captions

import (
	"encoding/json"
	"net/http"
	"slices"
	"strings"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin/plugintest"
)

func TestSaveAndRemove(t *testing.T) {
	data := &plugintest.Data{}
	add := func(r *plugin.Router) { addRoutes(r, data) }
	body := `{"name":" Instagram ","platform":"instagram","template":"{title}\n📷 {camera}\n\n","places":[{"when":"2","text":" {place1}, {place2} ","more":[" {place1Romanized} "," "]},{"has":["city"],"lacks":["state"],"text":" "}],"placeReplacements":[{"from":"United States of America","to":"USA"},{"from":" ","to":"x"}],"noBreak":[" San Francisco "],"stateAbbreviations":true}`
	if code := plugintest.Send(t, ID, add, http.MethodPut, "/captions/instagram", body).Code; code != http.StatusOK {
		t.Fatalf("PUT status %d", code)
	}
	saved, _ := json.Marshal(data.Entry)
	// The name is trimmed, the text loses its trailing blank lines, and the place name forms,
	// exceptions and values that never break are trimmed without empty ones.
	want := `{"id":"instagram","name":"Instagram","platform":"instagram","template":"{title}\n📷 {camera}","places":[{"when":"2","text":"{place1}, {place2}","more":["{place1Romanized}"]}],"placeReplacements":[{"from":"United States of America","to":"USA"}],"noBreak":["San Francisco"],"stateAbbreviations":true}`
	if data.Folder != "captions" || string(saved) != want {
		t.Errorf("saved %s/%s, want captions/%s", data.Folder, saved, want)
	}
	if code := plugintest.Send(t, ID, add, http.MethodDelete, "/captions/instagram", "").Code; code != http.StatusOK || !data.Deleted {
		t.Errorf("DELETE status %d, deleted %v", code, data.Deleted)
	}
}

func TestValidRefusesABadTemplate(t *testing.T) {
	tests := []struct {
		name     string
		template Template
	}{
		{"no name", Template{ID: "a", Template: "{title}"}},
		{"no text", Template{ID: "a", Name: "A", Template: "  \n"}},
		{"too long", Template{ID: "a", Name: "A", Template: strings.Repeat("a", maxTemplate+1)}},
		{"bad ID", Template{ID: "A A", Name: "A", Template: "{title}"}},
		{"too many form lines", Template{ID: "a", Name: "A", Template: "{title}", Places: []PlaceForm{{Text: "{city}", More: slices.Repeat([]string{"{city}"}, maxPlaceFormLines+1)}}}},
		{"bad condition field", Template{ID: "a", Name: "A", Template: "{title}", Places: []PlaceForm{{Has: []string{"city state"}, Text: "{city}"}}}},
		{"bad place count", Template{ID: "a", Name: "A", Template: "{title}", Places: []PlaceForm{{When: "4", Text: "{place1}"}}}},
		{"long place form", Template{ID: "a", Name: "A", Template: "{title}", Places: []PlaceForm{{When: "any", Text: strings.Repeat("a", maxText+1)}}}},
		{"long place exception", Template{ID: "a", Name: "A", Template: "{title}", PlaceReplacements: []PlaceReplacement{{From: "a", To: strings.Repeat("a", maxText+1)}}}},
		{"too many place forms", Template{ID: "a", Name: "A", Template: "{title}", Places: slices.Repeat([]PlaceForm{{When: "any", Text: "{city}"}}, maxPlaceForms+1)}},
		{"long value that never breaks", Template{ID: "a", Name: "A", Template: "{title}", NoBreak: []string{strings.Repeat("a", maxText+1)}}},
	}
	for _, tt := range tests {
		if _, problem := valid(tt.template, tt.template.ID); problem == "" || !strings.HasSuffix(problem, ".") {
			t.Errorf("%s: valid() problem = %q, want a sentence saying what's wrong", tt.name, problem)
		}
	}
}

func TestValidNoBreak(t *testing.T) {
	got, problem := validNoBreak([]string{" San Francisco ", "", "San Francisco", "ISO"})
	if problem != "" || !slices.Equal(got, []string{"San Francisco", "ISO"}) {
		t.Errorf("validNoBreak() = %q, %q", got, problem)
	}
	many := make([]string, maxNoBreak+1)
	for i := range many {
		many[i] = strings.Repeat("a", i%maxText+1) + string(rune('a'+i/maxText))
	}
	if _, problem := validNoBreak(many); problem == "" {
		t.Error("validNoBreak(too many) = no problem, want one")
	}
}

func TestClash(t *testing.T) {
	others := []json.RawMessage{json.RawMessage(`{"id":"instagram","name":"Instagram","template":"{title}"}`)}
	if got := Kind.Clash(json.RawMessage(`{"id":"other","name":"INSTAGRAM","template":"{title}"}`), others); !strings.Contains(got, `"Instagram" (instagram)`) {
		t.Errorf("same name: clash %q, want one naming the other template", got)
	}
}

func TestKindIsInTheScriptsList(t *testing.T) {
	plugintest.CheckKindListed(t, ID, Kind)
}
