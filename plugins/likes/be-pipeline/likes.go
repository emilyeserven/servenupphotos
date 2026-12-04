package likes

import (
	"encoding/json"
	"fmt"
	"regexp"
	"slices"
	"strings"
	"unicode/utf8"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// Kind is the Likes plugin's kind of photo data file: one file per person, likes/<id>.json, which
// Commit combines into LIKES.json, and which a deleted photo is taken out of.
var Kind = plugin.DataKind{Key: "likes", Name: "viewer", Folder: ID, AllFile: "LIKES.json", WithoutPhoto: withoutPhoto}

// The most photos one person's list can like, the longest name, and the
// longest ID, as the host's other photo data files allow.
const (
	maxPhotos = 10000
	maxName   = 200
	maxID     = 100
)

// idPattern is a list's ID: lowercase letters and numbers, with single
// dashes between words, as the host's other photo data files' IDs are.
var idPattern = regexp.MustCompile(`^[a-z0-9]+(-[a-z0-9]+)*$`)

// Viewer is one person's Like list: the photos they liked on the portfolio's
// My Likes page and sent with "Send to photographer". Importing a person's
// list again replaces it, so each person's likes count once.
type Viewer struct {
	// ID is the list's file name, from the person's name.
	ID string `json:"id"`
	// Name is who sent the list, as the User Likes page shows it.
	Name string `json:"name"`
	// Photos are the IDs of the photos they liked, lowest first, each once.
	Photos []int `json:"photos"`
	// ImportedAt is when the list was last imported, as a UTC time such as
	// "2026-11-03T03:32:11Z".
	ImportedAt string `json:"importedAt"`
}

// valid checks v and returns it as it will be saved, with its name trimmed
// and its photos sorted, each once, or the message saying what's wrong.
func valid(v Viewer) (Viewer, string) {
	out := Viewer{ID: strings.TrimSpace(v.ID), Name: strings.TrimSpace(v.Name), Photos: likedPhotos(v.Photos)}
	switch {
	case !validID(out.ID):
		return out, fmt.Sprintf("Use a viewer ID of up to %d lowercase letters and numbers, with single dashes between words.", maxID)
	case out.Name == "":
		return out, "Give the person a name."
	case utf8.RuneCountInString(out.Name) > maxName:
		return out, fmt.Sprintf("Keep the name to %d characters.", maxName)
	case len(out.Photos) > 0 && out.Photos[0] < 1:
		return out, "Photo IDs are whole numbers from 1, such as 12."
	case len(out.Photos) > maxPhotos:
		return out, fmt.Sprintf("Keep the list to %d photos.", maxPhotos)
	}
	return out, ""
}

// validID reports whether id can name a list's file.
func validID(id string) bool {
	return len(id) <= maxID && idPattern.MatchString(id)
}

// likedPhotos is ids sorted, each once.
func likedPhotos(ids []int) []int {
	out := slices.Compact(slices.Sorted(slices.Values(ids)))
	if out == nil {
		return []int{}
	}
	return out
}

// withoutPhoto takes a deleted photo's ID out of the list file entry,
// reporting whether it was in it.
func withoutPhoto(entry json.RawMessage, photo plugin.DeletedPhoto) (any, bool) {
	var v Viewer
	if photo.ID == 0 || json.Unmarshal(entry, &v) != nil || !slices.Contains(v.Photos, photo.ID) {
		return nil, false
	}
	v.Photos = slices.DeleteFunc(v.Photos, func(id int) bool { return id == photo.ID })
	return v, true
}
