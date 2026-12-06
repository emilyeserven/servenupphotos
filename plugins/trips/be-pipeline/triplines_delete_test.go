package trips

import (
	"encoding/json"
	"strings"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

func TestTripLineWithoutFirstPhoto(t *testing.T) {
	after := 1
	line := TripLine{
		Segments: []TripSegment{{Mode: ModeWalk, Photos: []int{1, 2, 3}}},
		Visits:   []TripVisit{{Name: "Breakfast", After: &after}},
	}
	if !tripLineWithout(&line, 1) {
		t.Fatal("tripLineWithout() = false, want a change")
	}
	if v := line.Visits[0]; v.After != nil || !v.First {
		t.Errorf("visit = %+v, want it first in the day", v)
	}
	if got := line.Segments[0].Photos; len(got) != 2 || got[0] != 2 {
		t.Errorf("photos = %v, want [2 3]", got)
	}
}

func TestLineWithoutPhoto(t *testing.T) {
	file := `{"id":"2025-01-19","day":"2025-01-19","auto":false,` +
		`"segments":[{"mode":"walk","photos":[2,1,3],"via":[{"after":1,"latitude":1,"longitude":2}]},{"mode":"walk","photos":[1]}],` +
		`"visits":[{"name":"Lunch","kind":"food","latitude":1,"longitude":2,"after":1,"photos":[1]}],` +
		`"fences":[{"name":"Park","photos":[1],"shape":[]}],"order":[2,1,3]}`
	cleaned, changed := lineWithoutPhoto(json.RawMessage(file), plugin.DeletedPhoto{ID: 1})
	if !changed {
		t.Fatal("lineWithoutPhoto() = unchanged, want photo 1 taken off")
	}
	b, _ := json.Marshal(cleaned)
	got := string(b)
	for _, want := range []string{`"photos":[2,3]`, `"after":2`, `"order":[2,3]`} {
		if !strings.Contains(got, want) {
			t.Errorf("cleaned = %s, want %s", got, want)
		}
	}
	for _, gone := range []string{"Park", `"photos":[1]`, `"photos":[]`} {
		if strings.Contains(got, gone) {
			t.Errorf("cleaned = %s, want no %s", got, gone)
		}
	}
	story := `{"id":"story-2025-01-19","date":"2025-01-19","photos":[{"id":1}]}`
	if _, changed := lineWithoutPhoto(json.RawMessage(story), plugin.DeletedPhoto{ID: 1}); changed {
		t.Error("lineWithoutPhoto() changed a story")
	}
}

func TestTripClash(t *testing.T) {
	others := []json.RawMessage{json.RawMessage(`{"id":"seoul","name":"Seoul","start":"2026-08-01","end":"2026-08-03"}`)}
	if msg := tripClash(json.RawMessage(`{"id":"x","name":"X","start":"2026-08-03","end":"2026-08-04"}`), others); !strings.Contains(msg, "Seoul") {
		t.Errorf("tripClash() = %q, want Seoul's days named", msg)
	}
	if msg := tripClash(json.RawMessage(`{"id":"x","name":"X","start":"2026-08-04","end":"2026-08-05"}`), others); msg != "" {
		t.Errorf("tripClash() = %q, want none", msg)
	}
}
