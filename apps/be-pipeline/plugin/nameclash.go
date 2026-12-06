package plugin

import (
	"encoding/json"
	"fmt"
	"strings"
)

// named is the part of an entry NameClash reads: its ID and its name.
type named struct{ ID, Name string }

// NameClash is a DataKind's Clash for a kind whose entries have an "id" and a "name" that two
// can't share, ignoring case and spaces around it, such as custom lenses or caption templates:
// it refuses an entry another one has the name of, saying so with what, the kind's name in the
// sentence ("custom lens"). Saving an entry again under its own name is fine.
func NameClash(what string) func(entry json.RawMessage, others []json.RawMessage) string {
	return func(entry json.RawMessage, others []json.RawMessage) string {
		var e named
		if json.Unmarshal(entry, &e) != nil {
			return ""
		}
		for _, raw := range others {
			var o named
			if json.Unmarshal(raw, &o) != nil || o.ID == "" || o.ID == e.ID {
				continue
			}
			if strings.EqualFold(strings.TrimSpace(o.Name), strings.TrimSpace(e.Name)) {
				return fmt.Sprintf("There's already a %s named %q (%s). Pick another name.", what, o.Name, o.ID)
			}
		}
		return ""
	}
}
