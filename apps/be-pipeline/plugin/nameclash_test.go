package plugin

import (
	"encoding/json"
	"testing"
)

func TestNameClash(t *testing.T) {
	clash := NameClash("caption template")
	others := []json.RawMessage{json.RawMessage(`{"id":"instagram","name":"Instagram"}`), json.RawMessage(`not json`)}
	want := `There's already a caption template named "Instagram" (instagram). Pick another name.`
	if got := clash(json.RawMessage(`{"id":"other","name":" INSTAGRAM "}`), others); got != want {
		t.Errorf("same name, ignoring case: %q, want %q", got, want)
	}
	// Saving an entry again under its own name is fine.
	if got := clash(json.RawMessage(`{"id":"instagram","name":"Instagram"}`), others); got != "" {
		t.Errorf("itself: %q", got)
	}
	if got := clash(json.RawMessage(`{"id":"short","name":"Short"}`), others); got != "" {
		t.Errorf("another name: %q", got)
	}
}
