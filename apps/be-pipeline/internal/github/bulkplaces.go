package github

import (
	"bytes"
	"cmp"
	"context"
	"encoding/json"
	"net/http"
	"slices"
	"strings"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
)

// BulkPlacePick is the photos Bulk Places picked to find places for together.
type BulkPlacePick struct {
	// Branch and PullRequest are as in BaseURLPreview.
	Branch      string              `json:"branch"`
	PullRequest *BaseURLPullRequest `json:"pullRequest"`
	PhotoFiles  int                 `json:"photoFiles"`
	// Unplaced is how many photo files have no places, not counting the
	// ones an LLM found no place for.
	Unplaced int `json:"unplaced"`
	// NoPlaceFound is how many photo files without places were left out
	// because an LLM found no place for them.
	NoPlaceFound int            `json:"noPlaceFound"`
	Photos       []BulkTagPhoto `json:"photos"`
}

// BulkPlacePickOptions is what Bulk Places picks by: Bulk tagging's options,
// and the photos an LLM found no place for.
type BulkPlacePickOptions struct {
	BulkTagPickOptions
	// NoPlaceFound is the paths of the photos an LLM found no place for, as
	// this browser remembers them, which are never picked or counted.
	NoPlaceFound []string `json:"noPlaceFound"`
}

// PickBulkPlacePhotos picks up to opts.Count related photos (1 to 50, 5 when
// unset) without places, leaving out opts.Skip's paths, as PickBulkTagPhotos
// picks photos without tags: the first by path, then the ones that share its
// city or country, genres and date. Photos in opts.NoPlaceFound are neither
// picked nor counted as without places. It only reads.
func (c *Client) PickBulkPlacePhotos(ctx context.Context, gh settings.GitHub, opts BulkPlacePickOptions) (BulkPlacePick, error) {
	scan, perr := c.scanPhotos(ctx, gh)
	if perr != nil {
		return BulkPlacePick{}, perr
	}
	_, placeless := photosWhere(scan, nil, func(p bulkPhoto) bool { return len(p.places) == 0 })
	photos, unplaced := photosWhere(scan, opts.Skip, func(p bulkPhoto) bool {
		return len(p.places) == 0 && !slices.Contains(opts.NoPlaceFound, p.file.path)
	})
	if len(photos) == 0 {
		return BulkPlacePick{}, publishErr(http.StatusNotFound, "There are no more photos without places to pick from. Start over to pick from every one again.")
	}
	pick := BulkPlacePick{
		Branch:       scan.branch,
		PhotoFiles:   len(scan.files),
		Unplaced:     unplaced,
		NoPlaceFound: placeless - unplaced,
		Photos:       pickRelated(photos, bulkTagCount(opts.Count), relate),
	}
	if scan.pr != nil {
		pick.PullRequest = &BaseURLPullRequest{Number: scan.pr.Number, URL: scan.pr.HTMLURL}
	}
	return pick, nil
}

// BulkPlacesPhoto is the places to give one photo file, and the city, state
// and country to write in by hand where it shows none.
type BulkPlacesPhoto struct {
	Path string `json:"path"`
	// Places replace the photo's places, the most specific first.
	Places []PhotoPlace `json:"places"`
	// CustomCity, CustomState and CustomCountry are saved as the photo's
	// custom ones when set; "" leaves the photo's own.
	CustomCity    string `json:"customCity,omitempty"`
	CustomState   string `json:"customState,omitempty"`
	CustomCountry string `json:"customCountry,omitempty"`
}

// BulkPlaces is what Bulk Places saves, as the review left it: the new
// places to make, and the places to give each photo.
type BulkPlaces struct {
	NewPlaces []Place           `json:"newPlaces"`
	Photos    []BulkPlacesPhoto `json:"photos"`
}

// BulkPlacesResult says where Bulk Places' changes were saved: in the
// pending changes, for the next Commit.
type BulkPlacesResult struct {
	pendingSave
	// NewPlaces is how many places were made.
	NewPlaces int `json:"newPlaces"`
	// Photos is how many photo files changed; the others already had them.
	Photos int `json:"photos"`
}

// photoRelations are the words a photo can be joined to a place with, or ""
// for none.
var photoRelations = append([]string{""}, slices.DeleteFunc(slices.Clone(placeRelations), func(r string) bool { return r == "," })...)

// ApplyBulkPlaces makes the new places, as SavePlace checks them, and gives
// each photo its places, all as one save in the pending changes. Nothing is
// saved when a place can't be made or a photo can't be read.
func (c *Client) ApplyBulkPlaces(ctx context.Context, gh settings.GitHub, bulk BulkPlaces) (BulkPlacesResult, error) {
	if len(bulk.Photos) == 0 || len(bulk.Photos) > maxBulkTagPhotos {
		return BulkPlacesResult{}, publishErr(http.StatusBadRequest, "Give places to 1 to %d photos at a time.", maxBulkTagPhotos)
	}
	scan, perr := c.scanPhotos(ctx, gh)
	if perr != nil {
		return BulkPlacesResult{}, perr
	}
	entries := scan.w.entries(Places)
	placeChanges, entries, perr := newPlaceFiles(scan.w, entries, bulk.NewPlaces)
	if perr != nil {
		return BulkPlacesResult{}, perr
	}
	photoChanges, placed, perr := placedPhotos(scan, placeNames(entries), bulk.Photos)
	if perr != nil {
		return BulkPlacesResult{}, perr
	}
	if len(placeChanges)+len(photoChanges) == 0 {
		return BulkPlacesResult{}, publishErr(http.StatusConflict, "Those photos already have those places, so there's nothing to change.")
	}
	saved, perr := c.saveFiles(scan.w, slices.Concat(placeChanges, photoChanges))
	if perr != nil {
		return BulkPlacesResult{}, perr
	}
	return BulkPlacesResult{pendingSave: saved, NewPlaces: len(placeChanges), Photos: placed}, nil
}

// newPlaceFiles is a new place file for each of places, checked as SavePlace
// checks it against entries, and entries with them added, so a later one can
// be in an earlier one.
func newPlaceFiles(w *workspace, entries []Entry, places []Place) ([]ScanChange, []Entry, *PublishError) {
	var changes []ScanChange
	for _, place := range places {
		p, perr := validPlace(place)
		if perr == nil {
			perr = placeNameTaken(entries, p)
		}
		if perr == nil {
			perr = badParent(entries, p)
		}
		if perr != nil {
			return nil, nil, publishErr(perr.Status, "%s: %s Nothing was changed.", place.Name, perr.Message)
		}
		file := w.root + "/" + Places.Folder + "/" + p.ID + ".json"
		if perr := w.ensureAbsent(file); perr != nil {
			return nil, nil, perr
		}
		b, _ := json.MarshalIndent(p, "", "  ")
		b = append(b, '\n')
		changes = append(changes, ScanChange{Path: file, After: b})
		entries = append(entries, Entry{Path: file, Data: b})
	}
	return changes, entries, nil
}

// placeNames is each readable place in entries' name, by ID.
func placeNames(entries []Entry) map[string]string {
	names := map[string]string{}
	for _, e := range entries {
		var p Place
		if json.Unmarshal(e.Data, &p) == nil && p.ID != "" {
			names[p.ID] = cmp.Or(p.Name, p.ID)
		}
	}
	return names
}

// placedPhotos is each of photos with its places given, leaving out the ones
// that already have them. Each place must be one of names'.
func placedPhotos(scan baseURLScan, names map[string]string, photos []BulkPlacesPhoto) ([]ScanChange, int, *PublishError) {
	var changes []ScanChange
	count := 0
	seen := map[string]bool{}
	for _, p := range photos {
		if seen[p.Path] {
			return nil, 0, publishErr(http.StatusBadRequest, "%s is listed more than once.", p.Path)
		}
		seen[p.Path] = true
		placed, perr := placedPhoto(scan, names, p)
		if perr != nil {
			return nil, 0, perr
		}
		changes = append(changes, placed...)
		if len(placed) > 0 {
			count++
		}
	}
	return changes, count, nil
}

// badPhotoPlaces fails unless places has one or two places, each one of
// names' with a relation a photo can have.
func badPhotoPlaces(names map[string]string, places []PhotoPlace) *PublishError {
	if len(places) == 0 || len(places) > 2 {
		return publishErr(http.StatusBadRequest, "Give each photo one or two places.")
	}
	for _, place := range places {
		if _, ok := names[place.ID]; !ok {
			return publishErr(http.StatusBadRequest, "%q isn't a place, so nothing was changed.", place.ID)
		}
		if !slices.Contains(photoRelations, place.Relation) {
			return publishErr(http.StatusBadRequest, "A photo's relation to a place is one of %s, or none.", strings.Join(photoRelations[1:], ", "))
		}
	}
	return nil
}

// placedPhoto is the files that give the photo file at p.Path p's places
// (its file of the Places plugin's places-photos, see
// plugin.DataKind.PhotoKey), place name and custom city, state and country,
// or none when it already has them.
func placedPhoto(scan baseURLScan, names map[string]string, p BulkPlacesPhoto) ([]ScanChange, *PublishError) {
	if perr := badPhotoPlaces(names, p.Places); perr != nil {
		return nil, perr
	}
	photos, perr := picked(scan, []string{p.Path})
	if perr != nil {
		return nil, perr
	}
	before := photos[0].file.content
	id, ok := photoID(before)
	if !ok {
		return nil, publishErr(http.StatusConflict, "%s has no photo ID, so nothing was changed. Fill in Missing fields on Update Data first.", p.Path)
	}
	after, err := withTexts(before, [][2]string{{"placeName", names[p.Places[0].ID]}, {"customCity", p.CustomCity}, {"customState", p.CustomState}, {"customCountry", p.CustomCountry}})
	if err != nil {
		return nil, publishErr(http.StatusConflict, "%s: %s, so nothing was changed.", p.Path, err)
	}
	var out []ScanChange
	if !bytes.Equal(before, after) {
		out = append(out, ScanChange{Path: p.Path, Before: before, After: after})
	}
	rows, _ := json.Marshal(p.Places)
	places, perr := scan.w.photoKeyChanges(id, map[string]json.RawMessage{photoPlacesKey: rows})
	if perr != nil {
		return nil, perr
	}
	return append(out, places...), nil
}

// photoPlacesKey is the photo key the Places plugin keeps each photo's places
// under (see plugin.DataKind.PhotoKey).
const photoPlacesKey = "places"

// withTexts is content with each key set to its text, unless the text is ""
// or the key already has it.
func withTexts(content []byte, texts [][2]string) ([]byte, error) {
	var current map[string]any
	_ = json.Unmarshal(content, &current)
	out := content
	for _, kv := range texts {
		if kv[1] == "" || current[kv[0]] == kv[1] {
			continue
		}
		value, _ := json.Marshal(kv[1])
		var err error
		if out, err = setTopLevel(out, kv[0], value); err != nil {
			return nil, err
		}
	}
	return out, nil
}
