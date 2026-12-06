package jsonfmt

import (
	"encoding/json"
	"os"
	"path/filepath"
	"testing"
)

// TestFormatJSONArrayMatchesOxfmt formats each file's entries again and
// expects the bytes oxfmt wrote after jq combined them, as the "Combine photo
// data" workflow does: ALLPHOTOS.json as the portfolio has it, and arrays.json
// formatted that way for the edge cases.
func TestFormatJSONArrayMatchesOxfmt(t *testing.T) {
	for _, tt := range []struct{ in, want string }{
		{"../../internal/github/testdata/combined/ALLPHOTOS.json", "../../internal/github/testdata/combined/ALLPHOTOS.json"},
		{"testdata/arrays.json", "testdata/arrays.want.json"},
	} {
		t.Run(tt.in, func(t *testing.T) {
			in, err := os.ReadFile(tt.in)
			if err != nil {
				t.Fatal(err)
			}
			want, err := os.ReadFile(tt.want)
			if err != nil {
				t.Fatal(err)
			}
			var entries []json.RawMessage
			if err := json.Unmarshal(in, &entries); err != nil {
				t.Fatal(err)
			}
			got, err := Array(entries)
			if err != nil {
				t.Fatalf("Array() error = %v", err)
			}
			if string(got) != string(want) {
				t.Errorf("Array() =\n%s\nwant\n%s", got, want)
			}
		})
	}
}

func TestFormatJSONArrayEmpty(t *testing.T) {
	got, err := Array(nil)
	if err != nil || string(got) != "[]\n" {
		t.Errorf("Array(nil) = %q, %v; want []", got, err)
	}
	if _, err := Array([]json.RawMessage{json.RawMessage(`{"a":`)}); err == nil {
		t.Error("Array() of broken JSON: want an error")
	}
}

// TestFormatJSONFileMatchesCommittedData formats every committed photo,
// album, tag, place and localization file again and expects it unchanged,
// since CI checks them all with oxfmt.
func TestFormatJSONFileMatchesCommittedData(t *testing.T) {
	paths, err := filepath.Glob("../../../portfolio/src/data/*/*.json")
	if err != nil || len(paths) == 0 {
		t.Fatalf("no data files found: %v", err)
	}
	for _, p := range paths {
		want, err := os.ReadFile(p) //nolint:gosec // A path from the Glob above.
		if err != nil {
			t.Fatal(err)
		}
		if got := File(want); string(got) != string(want) {
			t.Errorf("File(%s) =\n%s\nwant\n%s", p, got, want)
		}
	}
}

func TestFormatJSONFileCollapsesShortLists(t *testing.T) {
	in := "{\n  \"tags\": [\n    \"a\"\n  ],\n  \"places\": [\n    {\n      \"id\": \"x\"\n    }\n  ]\n}"
	want := "{\n  \"tags\": [\"a\"],\n  \"places\": [\n    {\n      \"id\": \"x\"\n    }\n  ]\n}\n"
	if got := File([]byte(in)); string(got) != want {
		t.Errorf("File() =\n%s\nwant\n%s", got, want)
	}
	if got := File([]byte(`{"a":`)); string(got) != `{"a":` {
		t.Errorf("File() of broken JSON = %q, want it unchanged", got)
	}
}
