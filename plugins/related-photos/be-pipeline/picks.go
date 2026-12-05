package relatedphotos

import (
	"fmt"
	"slices"
	"strconv"
	"strings"
	"unicode/utf8"
)

// maxNote is the longest note a picked photo can have, in characters.
const maxNote = 280

// Picks is the photos picked by hand to show first in one photo's More like this drawer, as the
// pipeline sends them.
type Picks struct {
	// IDs are the picked photos, in order.
	IDs []int `json:"ids"`
	// Notes is the note to show beside each picked photo, by its ID, such as "The same alley at
	// night". A picked photo may have none.
	Notes map[string]string `json:"notes"`
}

// checkPicks checks picks for the photo self, given every photo's ID, and returns the notes to
// save (trimmed, keeping only the non-empty ones for picked photos), or the message saying what's
// wrong.
func checkPicks(self int, picks Picks, ids map[int]bool) (map[string]string, string) {
	if !ids[self] {
		return nil, fmt.Sprintf("There's no photo with the ID %d.", self)
	}
	if len(picks.IDs) > maxRelated {
		return nil, fmt.Sprintf("Pick up to %d photos, as many as the drawer shows.", maxRelated)
	}
	seen := map[int]bool{}
	for _, id := range picks.IDs {
		switch {
		case id == self:
			return nil, "A photo can't be picked as like itself."
		case seen[id]:
			return nil, fmt.Sprintf("Photo %d is picked more than once.", id)
		case !ids[id]:
			return nil, fmt.Sprintf("There's no photo with the ID %d, so nothing was changed.", id)
		}
		seen[id] = true
	}
	return pickNotes(picks)
}

// pickNotes is picks' notes as they're saved, trimmed, keeping only the non-empty ones for picked
// photos, or the message saying one is too long.
func pickNotes(picks Picks) (map[string]string, string) {
	out := map[string]string{}
	for _, id := range picks.IDs {
		key := strconv.Itoa(id)
		note := strings.TrimSpace(picks.Notes[key])
		if utf8.RuneCountInString(note) > maxNote {
			return nil, fmt.Sprintf("The note for photo %d is longer than %d characters.", id, maxNote)
		}
		if note != "" {
			out[key] = note
		}
	}
	return out, ""
}

// photoIDs is the ID of each photo, to check picks against.
func photoIDs(photos []photo) map[int]bool {
	out := make(map[int]bool, len(photos))
	for _, p := range photos {
		out[p.id] = true
	}
	return out
}

// withPicks is the photo's file with picks saved in it, keeping the photos found for it.
func withPicks(before Related, picks Picks, notes map[string]string) Related {
	after := before
	after.Picked = slices.Clone(picks.IDs)
	if after.Picked == nil {
		after.Picked = []int{}
	}
	after.Notes = notes
	return after
}
