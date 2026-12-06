package genres

import (
	"encoding/json"
	"maps"
	"slices"
	"testing"
)

func TestSetTree(t *testing.T) {
	s, _, groups := newServer(nil)
	got, err := s.setTree(t.Context(), []TreeEntry{
		{ID: "street", Name: " Street "},
		{ID: "architecture", Name: "Buildings"},
		{ID: "traditional-architecture", Name: "Traditional architecture", Parent: ""},
	})
	if err != nil || got.Files != 2 {
		t.Fatalf("setTree() = %+v, %v", got, err)
	}
	edit := groups.Saves[0].Edit
	want := map[string]map[string]json.RawMessage{
		"street":                   {"order": json.RawMessage("1")},
		"architecture":             {"order": json.RawMessage("2"), "name": json.RawMessage(`"Buildings"`)},
		"traditional-architecture": {"order": json.RawMessage("3"), "parent": json.RawMessage("null")},
	}
	for id, keys := range want {
		if !maps.EqualFunc(edit[id], keys, func(a, b json.RawMessage) bool { return slices.Equal(a, b) }) {
			t.Errorf("edit[%s] = %s, want %s", id, edit[id], keys)
		}
	}

	all := func(e ...TreeEntry) []TreeEntry {
		return append([]TreeEntry{{ID: "street", Name: "Street"}, {ID: "architecture", Name: "Architecture"}}, e...)
	}
	for name, entries := range map[string][]TreeEntry{
		"empty":       nil,
		"left out":    all(),
		"not a genre": all(TreeEntry{ID: "traditional-architecture", Name: "T"}, TreeEntry{ID: "nope", Name: "Nope"}),
		"twice":       all(TreeEntry{ID: "street", Name: "S"}),
		"no name":     all(TreeEntry{ID: "traditional-architecture", Name: " "}),
		"same name":   all(TreeEntry{ID: "traditional-architecture", Name: "street"}),
		"taken name":  all(TreeEntry{ID: "traditional-architecture", Name: "Temple"}),
		"no parent":   all(TreeEntry{ID: "traditional-architecture", Name: "T", Parent: "nope"}),
		"loop":        {{ID: "street", Name: "Street", Parent: "architecture"}, {ID: "architecture", Name: "Architecture", Parent: "street"}, {ID: "traditional-architecture", Name: "T"}},
	} {
		if _, err := s.setTree(t.Context(), entries); err == nil {
			t.Errorf("setTree(%s) error = nil", name)
		}
	}
}
