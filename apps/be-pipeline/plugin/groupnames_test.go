package plugin

import (
	"slices"
	"testing"
)

func TestGroupID(t *testing.T) {
	for name, want := range map[string]string{
		"Street Photography": "street-photography",
		"Café  au lait!":     "cafe-au-lait",
		"???":                "",
	} {
		if got := GroupID(name); got != want {
			t.Errorf("GroupID(%q) = %q, want %q", name, got, want)
		}
	}
}

func TestGroupNamesPlan(t *testing.T) {
	n := NewGroupNames(
		map[string]string{"street": "Street", "landscape": "Landscape"},
		map[string]string{"japan": "an album has that name", "street": "a tag has that name"},
	)
	var fresh []string
	plan := n.Plan([]string{"landscape"}, []string{"#Street", "Landscape", "Japan", "Night sky", "night-sky", "!!"}, func(id, _ string) {
		fresh = append(fresh, id)
	})
	if !slices.Equal(plan.Add, []string{"street", "night-sky"}) || !slices.Equal(plan.Already, []string{"landscape"}) {
		t.Errorf("Plan() = %+v, want street and night-sky added, landscape already there", plan)
	}
	if len(plan.Skipped) != 2 || plan.Skipped[0].Name != "Japan" || plan.Skipped[0].Reason != "an album has that name" {
		t.Errorf("Plan().Skipped = %+v, want Japan (an album's) and !! (no ID)", plan.Skipped)
	}
	if !slices.Equal(fresh, []string{"night-sky", "night-sky"}) {
		t.Errorf("onFresh got %v, want night-sky each time it came up", fresh)
	}
}
