package tags

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"regexp"
	"slices"
	"strings"
	"unicode/utf8"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// tagFile is one readable tag file, as the tag tools read it.
type tagFile struct {
	ID          string
	Name        string
	Description string
	// Parent is the ID of the more general tag it's under, or "" at the top
	// level.
	Parent string
	// Favorite is true for a tag pinned to the top of the tag lists.
	Favorite bool
}

// readTags is every readable tag file as the next Commit will have them, by
// ID.
func readTags(ctx context.Context, data plugin.Data) (map[string]tagFile, error) {
	files, err := data.List(ctx, Kind.Folder)
	if err != nil {
		return nil, err
	}
	out := map[string]tagFile{}
	for _, raw := range files {
		var f struct {
			ID, Name, Description string
			Parent                *string
			Favorite              bool
		}
		if json.Unmarshal(raw, &f) != nil || f.ID == "" {
			continue
		}
		out[f.ID] = tagFile{ID: f.ID, Name: f.Name, Description: f.Description, Parent: plugin.FirstText(f.Parent), Favorite: f.Favorite}
	}
	return out, nil
}

// photo is one photo file as the tag tools read it.
type photo struct {
	plugin.PhotoFile
	// id is its photo ID, or nil when it has none yet.
	id *int
	// tags is the IDs of the tags that list it, in their order.
	tags []string
	// notes is its photographer-only notes, "" when it has none.
	notes string
	// title, city and country are as the Tag library exports them.
	title, city, country   string
	places, genres, albums []string
}

// readPhoto reads what the tag tools use from f, a readable photo file.
func readPhoto(f plugin.PhotoFile) photo {
	var data struct {
		ID                                                     *int
		Tags, Genres, Albums                                   []string
		Places                                                 []struct{ ID string }
		Notes, Title, City, CustomCity, Country, CustomCountry *string
	}
	_ = json.Unmarshal(f.Data, &data)
	p := photo{
		PhotoFile: f, id: data.ID, tags: data.Tags, notes: plugin.FirstText(data.Notes),
		title: plugin.FirstText(data.Title), city: plugin.FirstText(data.CustomCity, data.City), country: plugin.FirstText(data.CustomCountry, data.Country),
		genres: data.Genres, albums: data.Albums,
	}
	for _, place := range data.Places {
		if place.ID != "" {
			p.places = append(p.places, place.ID)
		}
	}
	return p
}

// readablePhotos is scan's readable photo files.
func readablePhotos(scan plugin.PhotoScan) []photo {
	var out []photo
	for _, f := range scan.Files {
		if f.Error == "" {
			out = append(out, readPhoto(f))
		}
	}
	return out
}

// allReadable fails when a photo file in scan couldn't be read, since it may
// list a tag that's changed. so ends its message, such as "the tags weren't
// changed".
func allReadable(scan plugin.PhotoScan, so string) error {
	for _, f := range scan.Files {
		if f.Error != "" {
			return failf(http.StatusConflict, "%s couldn't be read (%s), so %s.", f.Path, f.Error, so)
		}
	}
	return nil
}

// failf is a failure the page shows, with status and the message format
// makes, answered as {"message": …}.
func failf(status int, format string, args ...any) error {
	message := fmt.Sprintf(format, args...)
	return &plugin.Failure{Status: status, Message: message, Body: map[string]string{"message": message}}
}

// tagIDPattern is what a tag's ID looks like: lowercase kebab-case.
var tagIDPattern = regexp.MustCompile(`^[a-z0-9]+(-[a-z0-9]+)*$`)

// maxTagDescription is the longest description, in characters, a tag can
// have: a few sentences, far more than the one line asked for.
const maxTagDescription = 1000

// newTag is a tag file to make, as Bulk tagging and the Tag library save
// one: a tag's name is its ID.
type newTag struct {
	ID          string  `json:"id"`
	Name        string  `json:"name"`
	Description string  `json:"description"`
	Parent      *string `json:"parent,omitempty"`
}

// newTagFile is the file of a new tag with the ID id, the description
// description and the parent parent ("" for none).
func newTagFile(id, description, parent string) newTag {
	t := newTag{ID: id, Name: id, Description: description}
	if parent != "" {
		t.Parent = &parent
	}
	return t
}

// checkNewTag says why id can't be a new tag with description, or "", in
// words that go after "Couldn't make it:": it isn't lowercase kebab-case, is
// too long, or is a name taken (lowercased IDs and names → why, as
// Data.TakenNames gives them), or the description is too long.
func checkNewTag(id, description string, taken map[string]string) string {
	switch {
	case len(id) > plugin.MaxGroupIDLength || !tagIDPattern.MatchString(id):
		return fmt.Sprintf("the ID must be up to %d lowercase letters and numbers, with single dashes between words", plugin.MaxGroupIDLength)
	case utf8.RuneCountInString(description) > maxTagDescription:
		return fmt.Sprintf("the description is longer than %d characters", maxTagDescription)
	}
	if why, ok := taken[strings.ToLower(id)]; ok {
		return fmt.Sprintf("%q can't be a new tag: %s", id, why)
	}
	return ""
}

// orEmpty is ids, or an empty list rather than null.
func orEmpty(ids []string) []string {
	if ids == nil {
		return []string{}
	}
	return ids
}

// sortedKeys is m's keys, sorted.
func sortedKeys[V any](m map[string]V) []string {
	out := make([]string, 0, len(m))
	for k := range m {
		out = append(out, k)
	}
	slices.Sort(out)
	return out
}
