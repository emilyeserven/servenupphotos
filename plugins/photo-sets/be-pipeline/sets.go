package photosets

import (
	"encoding/json"
	"fmt"
	"regexp"
	"slices"
	"strings"
	"unicode/utf8"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// Kind is the Photo Sets plugin's kind of photo data file: one file per set,
// photo-sets/<id>.json, which Commit combines into PHOTOSETS.json, which a
// deleted photo is taken out of, and where a photo can be in one set only.
var Kind = plugin.DataKind{
	Key: "photosets", Name: "Photo Set", Folder: ID, AllFile: "PHOTOSETS.json",
	WithoutPhoto: withoutPhoto, Clash: clash,
}

// The most photos one set can hold, the longest name, and the longest ID,
// as the host's other photo data files allow.
const (
	maxPhotos = 500
	maxName   = 200
	maxID     = 100
)

// idPattern is a set's ID: lowercase letters and numbers, with single dashes
// between words, as the host's other photo data files' IDs are.
var idPattern = regexp.MustCompile(`^[a-z0-9]+(-[a-z0-9]+)*$`)

// Set is a Photo Set file: photos that the portfolio's map always shows as
// one marker, however far in or out it's zoomed, rather than splitting them
// apart or grouping them with the photos around them.
type Set struct {
	// ID is made from the name when the set is made, and kept after that.
	ID string `json:"id"`
	// Name is how the pipeline lists it and the map's popup titles it, such
	// as "Gyeongbokgung at night".
	Name string `json:"name"`
	// Photos are the IDs of its photos, in the order the popup shows them;
	// the first is the one on its marker.
	Photos []int `json:"photos"`
}

// valid checks s and returns it as it will be saved, with its name trimmed
// and each photo listed once, or the message saying what's wrong.
func valid(s Set) (Set, string) {
	out := Set{ID: strings.TrimSpace(s.ID), Name: strings.TrimSpace(s.Name), Photos: []int{}}
	if len(out.ID) > maxID || !idPattern.MatchString(out.ID) {
		return out, fmt.Sprintf("Use a Photo Set ID of up to %d lowercase letters and numbers, with single dashes between words.", maxID)
	}
	if out.Name == "" || utf8.RuneCountInString(out.Name) > maxName {
		return out, fmt.Sprintf("Name the set, in up to %d characters.", maxName)
	}
	for _, id := range s.Photos {
		if id <= 0 {
			return out, "Photo IDs are whole numbers above 0."
		}
		if !slices.Contains(out.Photos, id) {
			out.Photos = append(out.Photos, id)
		}
	}
	if len(out.Photos) > maxPhotos {
		return out, fmt.Sprintf("A set holds up to %d photos.", maxPhotos)
	}
	return out, ""
}

// clash names the first of the saved set's photos that one of the other
// sets already has, as a photo can only be kept together with one group, or
// is "" when none do. Files that can't be read are left out.
func clash(entry json.RawMessage, others []json.RawMessage) string {
	var set Set
	if json.Unmarshal(entry, &set) != nil {
		return ""
	}
	for _, raw := range others {
		var o Set
		if json.Unmarshal(raw, &o) != nil || o.ID == set.ID {
			continue
		}
		for _, id := range o.Photos {
			if slices.Contains(set.Photos, id) {
				return fmt.Sprintf("Photo %d is already in the set %q. Take it out of that set first.", id, o.Name)
			}
		}
	}
	return ""
}

// withoutPhoto takes a deleted photo's ID out of the set file entry,
// reporting whether it was in it.
func withoutPhoto(entry json.RawMessage, photo plugin.DeletedPhoto) (any, bool) {
	var s Set
	if photo.ID == 0 || json.Unmarshal(entry, &s) != nil || !slices.Contains(s.Photos, photo.ID) {
		return nil, false
	}
	s.Photos = slices.DeleteFunc(s.Photos, func(id int) bool { return id == photo.ID })
	return s, true
}
