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

// Kind is the Compare plugin's kind of photo data file: one file per photo,
// compare/<photo ID>.json, which Commit combines into COMPARE.json. A deleted
// photo is taken out of every file, and a photo whose file marks it
// unselected is kept off the portfolio.
var Kind = plugin.DataKind{
	Key: "compare", Name: "compare mark", Folder: ID, AllFile: "COMPARE.json",
	WithoutPhoto: withoutPhoto,
	HidesPhoto:   hidesPhoto,
}

// The longest group name and reason, and the most winners, a mark can have.
const (
	maxName    = 200
	maxReason  = 2000
	maxWinners = 100
)

// datePattern is an Unselected Photos mark's day, as YYYY-MM-DD.
var datePattern = regexp.MustCompile(`^\d{4}-\d{2}-\d{2}$`)

// Mark is one photo's compare marks: the group it's in, whether it's one of
// the group's winners, and, once it lost, its Unselected Photos mark. A photo
// taken out of everything keeps a file with no marks, so Commit's list says
// it was taken out rather than losing track of it.
type Mark struct {
	// ID is the photo's ID, which is also the file's name.
	ID int `json:"id"`
	// Group is the name of the compare group it's in, or nil for none.
	Group *string `json:"group"`
	// Winner is true when it's one of its group's winners.
	Winner bool `json:"winner"`
	// Unselected is its Unselected Photos mark, or nil while it hasn't lost.
	Unselected *Unselected `json:"unselected"`
}

// Unselected is why a photo didn't win its compare group, set when the group
// is finished. An unselected photo is left out of ALLPHOTOS.json.
type Unselected struct {
	// Reason is why it wasn't chosen, as typed; "" for none.
	Reason string `json:"reason"`
	// Winners are the IDs of the photos chosen over it.
	Winners []int `json:"winners"`
	// Group is the compare group it lost in; "" for one set aside without a
	// group, such as a draft whose images were already gone.
	Group string `json:"group"`
	// Date is the day it lost, as YYYY-MM-DD.
	Date string `json:"date"`
	// Images is what's left of it in R2: "kept", "small" or "deleted".
	Images string `json:"images"`
}

// emptyMark is the photo's file with no marks.
func emptyMark(id int) Mark {
	return Mark{ID: id}
}

// isEmpty reports a mark with nothing in it.
func (m Mark) isEmpty() bool {
	return m.Group == nil && !m.Winner && m.Unselected == nil
}

// fileID is the name of the photo's file, its ID, such as "12".
func fileID(id int) string {
	return strconv.Itoa(id)
}

// readMarks is each readable file of the kind, by photo ID.
func readMarks(files []json.RawMessage) map[int]Mark {
	out := map[int]Mark{}
	for _, raw := range files {
		var m Mark
		if json.Unmarshal(raw, &m) != nil || m.ID < 1 {
			continue
		}
		out[m.ID] = m
	}
	return out
}

// valid checks m and returns it as it will be saved, with its group name
// trimmed (an empty one is none) and a winner only while it's in a group, or
// the message saying what's wrong.
func valid(m Mark) (Mark, string) {
	if m.ID < 1 {
		return m, "Photo IDs are whole numbers from 1, such as 12."
	}
	if m.Group != nil {
		name := strings.TrimSpace(*m.Group)
		m.Group = &name
		if name == "" {
			m.Group = nil
		}
	}
	if m.Group != nil && utf8.RuneCountInString(*m.Group) > maxName {
		return m, fmt.Sprintf("Keep a group's name to %d characters.", maxName)
	}
	m.Winner = m.Winner && m.Group != nil
	if m.Unselected != nil {
		return validUnselected(m)
	}
	return m, ""
}

// validUnselected checks m's Unselected Photos mark.
func validUnselected(m Mark) (Mark, string) {
	u := *m.Unselected
	switch {
	case utf8.RuneCountInString(u.Reason) > maxReason:
		return m, fmt.Sprintf("Keep why it wasn't chosen to %d characters.", maxReason)
	case utf8.RuneCountInString(u.Group) > maxName:
		return m, fmt.Sprintf("Keep a group's name to %d characters.", maxName)
	case !datePattern.MatchString(u.Date):
		return m, "The day it lost is YYYY-MM-DD, such as 2026-12-05."
	case !slices.Contains([]string{"kept", "small", "deleted"}, u.Images):
		return m, `What's left of it in R2 is "kept", "small" or "deleted".`
	case len(u.Winners) > maxWinners || slices.ContainsFunc(u.Winners, func(id int) bool { return id < 1 }):
		return m, fmt.Sprintf("List up to %d winners by photo ID.", maxWinners)
	}
	if u.Winners == nil {
		u.Winners = []int{}
	}
	m.Unselected = &u
	return m, ""
}

// withoutPhoto takes a deleted photo out of the file entry: the deleted
// photo's own file loses its marks, and every other file loses it from its
// Unselected Photos winners. It reports whether the file changed.
func withoutPhoto(entry json.RawMessage, photo plugin.DeletedPhoto) (any, bool) {
	var m Mark
	if photo.ID == 0 || json.Unmarshal(entry, &m) != nil {
		return nil, false
	}
	if m.ID == photo.ID {
		return emptyMark(m.ID), !m.isEmpty()
	}
	if m.Unselected == nil || !slices.Contains(m.Unselected.Winners, photo.ID) {
		return nil, false
	}
	u := *m.Unselected
	u.Winners = slices.DeleteFunc(slices.Clone(u.Winners), func(id int) bool { return id == photo.ID })
	m.Unselected = &u
	return m, true
}

// hidesPhoto is the ID of the photo the file entry marks unselected, which
// Commit keeps off the portfolio since its images may be gone, or 0.
func hidesPhoto(entry json.RawMessage) int {
	var m Mark
	if json.Unmarshal(entry, &m) != nil || m.Unselected == nil {
		return 0
	}
	return m.ID
}
