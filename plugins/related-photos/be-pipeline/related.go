package relatedphotos

import (
	"encoding/json"
	"slices"
	"strconv"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// Kind is the Related Photos plugin's kind of photo data file: one file per photo,
// related-photos/<photo ID>.json, which Commit combines into RELATEDPHOTOS.json, and which a
// deleted photo is taken out of.
var Kind = plugin.DataKind{
	Key: "relatedphotos", Name: "related photos", Folder: ID, AllFile: "RELATEDPHOTOS.json",
	WithoutPhoto: withoutPhoto,
}

// maxRelated is how many related photos the More like this drawer shows, so how many Find
// related photos keeps for each photo and how many can be picked by hand.
const maxRelated = 6

// Related is one photo's related photos, as the portfolio's More like this drawer shows them: the
// ones picked by hand first, then the ones Find related photos found.
type Related struct {
	// ID is the photo's ID, which is also the file's name.
	ID int `json:"id"`
	// Picked are the IDs of the photos picked by hand on the Related Photos page or the Photo
	// page, in order, up to maxRelated.
	Picked []int `json:"picked"`
	// Notes is the note the drawer shows beside each of Picked, by the picked photo's ID; a
	// photo without one is left out.
	Notes map[string]string `json:"notes"`
	// Similar are the IDs of the photos most like this one, best first, as Find related photos
	// last found them; the drawer shows them after Picked.
	Similar []int `json:"similar"`
}

// emptyRelated is the photo's file before anything is saved in it.
func emptyRelated(id int) Related {
	return Related{ID: id, Picked: []int{}, Notes: map[string]string{}, Similar: []int{}}
}

// readRelated is each readable file of the kind, by photo ID, with its lists never nil.
func readRelated(files []json.RawMessage) map[int]Related {
	out := map[int]Related{}
	for _, raw := range files {
		var r Related
		if json.Unmarshal(raw, &r) != nil || r.ID < 1 {
			continue
		}
		out[r.ID] = filled(r)
	}
	return out
}

// filled is r with its nil lists made empty, so it's saved as [] and {}.
func filled(r Related) Related {
	out := emptyRelated(r.ID)
	if r.Picked != nil {
		out.Picked = r.Picked
	}
	if r.Notes != nil {
		out.Notes = r.Notes
	}
	if r.Similar != nil {
		out.Similar = r.Similar
	}
	return out
}

// fileID is the name of the photo's file, its ID, such as "12".
func fileID(id int) string {
	return strconv.Itoa(id)
}

// withoutPhoto takes a deleted photo out of the file entry: out of its picks, their notes and the
// photos found, and every list of the deleted photo's own file, reporting whether it changed.
func withoutPhoto(entry json.RawMessage, photo plugin.DeletedPhoto) (any, bool) {
	var r Related
	if photo.ID == 0 || json.Unmarshal(entry, &r) != nil {
		return nil, false
	}
	r = filled(r)
	if r.ID == photo.ID {
		if len(r.Picked) == 0 && len(r.Similar) == 0 {
			return nil, false
		}
		return emptyRelated(r.ID), true
	}
	key := fileID(photo.ID)
	_, noted := r.Notes[key]
	if !noted && !slices.Contains(r.Picked, photo.ID) && !slices.Contains(r.Similar, photo.ID) {
		return nil, false
	}
	isDeleted := func(id int) bool { return id == photo.ID }
	r.Picked = slices.DeleteFunc(r.Picked, isDeleted)
	r.Similar = slices.DeleteFunc(r.Similar, isDeleted)
	delete(r.Notes, key)
	return r, true
}
