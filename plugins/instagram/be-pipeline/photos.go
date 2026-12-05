package instagram

import (
	"encoding/json"
	"strconv"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// Kind is the Instagram plugin's kind of file for the photos it plans: one file per photo on the
// calendar or holding the Grid Anchor, instagram/<photo ID>.json, which Commit combines into
// INSTAGRAM.json. A deleted photo's file is removed with it.
var Kind = plugin.DataKind{
	Key: "instagram", Name: "Instagram photo", Folder: ID, AllFile: "INSTAGRAM.json",
	WithoutPhoto: withoutPhoto,
}

// maxGroupName is the most characters a Grid Anchor's group name keeps.
const maxGroupName = 200

// Photo is one photo's place on the Instagram calendar and in the feed's grid.
type Photo struct {
	// ID is the photo's ID, which is also the file's name.
	ID int `json:"id"`
	// Day is the day the photo is planned to go up on Instagram, as YYYY-MM-DD, or nil when it
	// isn't on the calendar.
	Day *string `json:"day"`
	// GridAnchor marks the photo as the Grid Anchor: it and the photos just before it on the
	// calendar make one row of the feed, and every other row is counted from it.
	GridAnchor bool `json:"gridAnchor"`
	// GridGroupName is the optional name of the row the photo ends, or nil when it has none.
	GridGroupName *string `json:"gridGroupName"`
}

// empty reports whether p says nothing, so its file is removed rather than saved.
func (p Photo) empty() bool {
	return p.Day == nil && !p.GridAnchor && p.GridGroupName == nil
}

// validPhoto is p as it's saved, its group name trimmed (nil when blank), or why it can't be.
func validPhoto(p Photo) (Photo, string) {
	if p.ID < 1 {
		return p, "Name each photo by its ID, a whole number from 1."
	}
	if p.Day != nil {
		if _, err := time.Parse(time.DateOnly, *p.Day); err != nil {
			return p, "Give each photo's day as YYYY-MM-DD, such as 2026-11-10."
		}
	}
	if p.GridGroupName != nil {
		name := strings.TrimSpace(*p.GridGroupName)
		if utf8.RuneCountInString(name) > maxGroupName {
			return p, "Keep each group name to " + strconv.Itoa(maxGroupName) + " characters."
		}
		p.GridGroupName = &name
		if name == "" {
			p.GridGroupName = nil
		}
	}
	return p, ""
}

// withoutPhoto removes a deleted photo's own file; no other photo's file names it.
func withoutPhoto(entry json.RawMessage, photo plugin.DeletedPhoto) (any, bool) {
	var p Photo
	if photo.ID == 0 || json.Unmarshal(entry, &p) != nil || p.ID != photo.ID {
		return nil, false
	}
	return nil, true
}
