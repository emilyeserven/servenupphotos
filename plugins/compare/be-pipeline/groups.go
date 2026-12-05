package compare

import (
	"encoding/json"
	"fmt"
	"regexp"
	"slices"
	"strconv"
	"strings"
	"unicode/utf8"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// Kind is the Compare plugin's kind of photo data file: one file per compare
// group, compare/<group ID>.json, which Commit combines into COMPARE.json. A
// deleted photo is taken out of every group, and the photos that lost in a
// group are kept off the portfolio.
var Kind = plugin.DataKind{
	Key: "compare", Name: "compare group", Folder: ID, AllFile: "COMPARE.json",
	WithoutPhoto: withoutPhoto,
	HidesPhoto:   hidesPhoto,
}

// The longest group ID, name and reason, and the most photos a group can
// list in any one of its lists.
const (
	maxID     = 100
	maxName   = 200
	maxReason = 2000
	maxPhotos = 1000
)

// idPattern is a group's ID: lowercase letters and digits in words joined by
// hyphens, such as "lantern-street-at-dusk".
var idPattern = regexp.MustCompile(`^[a-z0-9]+(-[a-z0-9]+)*$`)

// datePattern is an Unselected Photos entry's day, as YYYY-MM-DD.
var datePattern = regexp.MustCompile(`^\d{4}-\d{2}-\d{2}$`)

// Group is one compare group's file: the photos being weighed in it, the
// ones picked as winners, and the photos that lost in it once it was
// finished. The photos are named by ID, so the photo files never name the
// group. A photo is in at most one group's Photos.
type Group struct {
	// ID is the group's own ID, which is also the file's name. It stays the
	// same when the group is renamed.
	ID string `json:"id"`
	// Name is the group's name, as the Compare page shows it.
	Name string `json:"name"`
	// Photos are the IDs of the photos being compared in it.
	Photos []int `json:"photos"`
	// Winners are the IDs of the photos in Photos picked to post.
	Winners []int `json:"winners"`
	// Unselected are the photos that lost in it, each kept off the portfolio
	// until it's moved back.
	Unselected []Unselected `json:"unselected"`
}

// Unselected is a photo that didn't win its compare group, with why. It's
// left out of ALLPHOTOS.json.
type Unselected struct {
	// ID is the photo's ID.
	ID int `json:"id"`
	// Reason is why it wasn't chosen, as typed; "" for none.
	Reason string `json:"reason"`
	// Winners are the IDs of the photos chosen over it.
	Winners []int `json:"winners"`
	// Date is the day it lost, as YYYY-MM-DD.
	Date string `json:"date"`
	// Images is what's left of it in R2: "kept", "small" or "deleted".
	Images string `json:"images"`
}

// isEmpty reports a group with no photos left in any of its lists, whose
// file is removed.
func (g Group) isEmpty() bool {
	return len(g.Photos) == 0 && len(g.Unselected) == 0
}

// readGroups is each readable file of the kind, in the order given.
func readGroups(files []json.RawMessage) []Group {
	return plugin.ParseEntries(files, func(g Group) bool { return idPattern.MatchString(g.ID) })
}

// validIDs checks a list of photo IDs: whole numbers from 1, each once.
func validIDs(ids []int, what string) string {
	if len(ids) > maxPhotos {
		return fmt.Sprintf("List up to %d %s.", maxPhotos, what)
	}
	seen := map[int]bool{}
	for _, id := range ids {
		if id < 1 || seen[id] {
			return fmt.Sprintf("List the %s once each by photo ID, such as 12.", what)
		}
		seen[id] = true
	}
	return ""
}

// valid checks g and returns it as it will be saved, with its name trimmed
// and every list [] rather than null, or the message saying what's wrong.
func valid(g Group) (Group, string) {
	g.Name = strings.TrimSpace(g.Name)
	switch {
	case !idPattern.MatchString(g.ID) || len(g.ID) > maxID:
		return g, "A group's ID is lowercase words joined by hyphens, such as lantern-street."
	case g.Name == "" || utf8.RuneCountInString(g.Name) > maxName:
		return g, fmt.Sprintf("Give the group a name of up to %d characters.", maxName)
	}
	if problem := validIDs(g.Photos, "photos"); problem != "" {
		return g, problem
	}
	if problem := validIDs(g.Winners, "winners"); problem != "" {
		return g, problem
	}
	if slices.ContainsFunc(g.Winners, func(id int) bool { return !slices.Contains(g.Photos, id) }) {
		return g, "A winner has to be one of the group's photos."
	}
	return validUnselected(g)
}

// validUnselected checks the photos that lost in g.
func validUnselected(g Group) (Group, string) {
	lost := make([]int, 0, len(g.Unselected))
	out := make([]Unselected, 0, len(g.Unselected))
	for _, u := range g.Unselected {
		u, problem := validLoser(u)
		if problem != "" {
			return g, problem
		}
		if slices.Contains(g.Photos, u.ID) {
			return g, "A photo can't be both in the group and unselected from it."
		}
		lost = append(lost, u.ID)
		out = append(out, u)
	}
	if problem := validIDs(lost, "unselected photos"); problem != "" {
		return g, problem
	}
	g.Photos, g.Winners, g.Unselected = orEmpty(g.Photos), orEmpty(g.Winners), out
	return g, ""
}

// validLoser checks one photo that lost.
func validLoser(u Unselected) (Unselected, string) {
	switch {
	case u.ID < 1:
		return u, "Photo IDs are whole numbers from 1, such as 12."
	case utf8.RuneCountInString(u.Reason) > maxReason:
		return u, fmt.Sprintf("Keep why it wasn't chosen to %d characters.", maxReason)
	case !datePattern.MatchString(u.Date):
		return u, "The day it lost is YYYY-MM-DD, such as 2026-12-05."
	case !slices.Contains([]string{"kept", "small", "deleted"}, u.Images):
		return u, `What's left of it in R2 is "kept", "small" or "deleted".`
	}
	if problem := validIDs(u.Winners, "winners"); problem != "" {
		return u, problem
	}
	u.Winners = orEmpty(u.Winners)
	return u, ""
}

// orEmpty is ids, or [] for none, so a file never says null.
func orEmpty(ids []int) []int {
	if ids == nil {
		return []int{}
	}
	return ids
}

// without is ids without id, and whether it was there.
func without(ids []int, id int) ([]int, bool) {
	if !slices.Contains(ids, id) {
		return ids, false
	}
	return slices.DeleteFunc(slices.Clone(ids), func(other int) bool { return other == id }), true
}

// withoutPhoto takes a deleted photo out of the group file entry: out of its
// photos, winners and unselected photos, and out of every unselected photo's
// winners. A group left with no photos is removed. It reports whether the
// file changed.
func withoutPhoto(entry json.RawMessage, photo plugin.DeletedPhoto) (any, bool) {
	var g Group
	if photo.ID == 0 || json.Unmarshal(entry, &g) != nil {
		return nil, false
	}
	var inPhotos, inWinners bool
	g.Photos, inPhotos = without(g.Photos, photo.ID)
	g.Winners, inWinners = without(g.Winners, photo.ID)
	changed := inPhotos || inWinners
	var kept []Unselected
	for _, u := range g.Unselected {
		if u.ID == photo.ID {
			changed = true
			continue
		}
		var wasWinner bool
		u.Winners, wasWinner = without(u.Winners, photo.ID)
		changed = changed || wasWinner
		kept = append(kept, u)
	}
	g.Unselected = kept
	if !changed {
		return nil, false
	}
	if g.isEmpty() {
		return nil, true
	}
	g.Photos, g.Winners = orEmpty(g.Photos), orEmpty(g.Winners)
	if g.Unselected == nil {
		g.Unselected = []Unselected{}
	}
	return g, true
}

// hidesPhoto is the IDs of the photos that lost in the group file entry,
// which Commit keeps off the portfolio since their images may be gone.
func hidesPhoto(entry json.RawMessage) []int {
	var g Group
	if json.Unmarshal(entry, &g) != nil {
		return nil
	}
	ids := make([]int, 0, len(g.Unselected))
	for _, u := range g.Unselected {
		ids = append(ids, u.ID)
	}
	return ids
}

// nonWord is a run of characters a group ID can't have.
var nonWord = regexp.MustCompile(`[^a-z0-9]+`)

// newID is an ID for a new group called name that none of taken has: its
// name in lowercase words joined by hyphens, with -2, -3 and so on added
// when that's taken.
func newID(name string, taken map[string]bool) string {
	base := strings.Trim(nonWord.ReplaceAllString(strings.ToLower(name), "-"), "-")
	if len(base) > maxID-4 {
		base = strings.Trim(base[:maxID-4], "-")
	}
	if base == "" {
		base = "group"
	}
	id := base
	for n := 2; taken[id]; n++ {
		id = base + "-" + strconv.Itoa(n)
	}
	return id
}
