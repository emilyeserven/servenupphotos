package albumlayouts

import (
	"encoding/json"
	"fmt"
	"regexp"
	"slices"
	"strings"
	"unicode/utf8"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// Kind is the plugin's kind of photo data file: one file per album with covers or a layout,
// album-layouts/<album ID>.json, which Commit combines into ALBUMLAYOUTS.json, and which a deleted
// photo is taken out of.
var Kind = plugin.DataKind{
	Key: "albumlayouts", Name: "album layout", Folder: ID, AllFile: "ALBUMLAYOUTS.json",
	WithoutPhoto: withoutPhoto,
}

// The most an album's covers and layout can hold, and the longest album ID.
const (
	maxCovers       = 5
	maxRows         = 200
	maxRowPhotos    = 4
	maxRowTextChars = 5000
	maxID           = 100
)

// albumIDPattern is an album's ID, as the host names album files: lowercase letters and numbers,
// with single dashes between words.
var albumIDPattern = regexp.MustCompile(`^[a-z0-9]+(-[a-z0-9]+)*$`)

// Row is one row of an album's layout: Markdown text above it, its photos side by side, and
// Markdown text below it. Every row is written with all three keys, empty when it has no text.
type Row struct {
	// TextAbove is Markdown shown above the row's photos.
	TextAbove string `json:"textAbove"`
	// Photos is the IDs of the row's photos, left to right; empty for a row that's only text.
	Photos []int `json:"photos"`
	// TextBelow is Markdown shown below the row's photos.
	TextBelow string `json:"textBelow"`
}

// Layout is one album's file: the album's ID, which is also the file's name, its cover photos and
// its rows.
type Layout struct {
	ID string `json:"id"`
	// Covers is the IDs of up to 5 photos that stand for the album on the portfolio's Albums page;
	// empty for its first 5 photos.
	Covers []int `json:"covers"`
	// Layout is the album's rows; empty for one photo after another.
	Layout []Row `json:"layout"`
}

// valid is the file to save for the album with the ID id from body, with each row's text trimmed
// and no nil lists, or why it can't be saved: the ID isn't an album's, there are more than 5
// covers or 200 rows, an ID isn't a photo's or is listed twice among the covers or in the rows, a
// row has more than 4 photos or more than 5,000 characters of text, or a row has neither photos
// nor text.
func valid(body Layout, id string) (Layout, string) {
	if len(id) > maxID || !albumIDPattern.MatchString(id) {
		return Layout{}, fmt.Sprintf("%q isn't an album's ID.", id)
	}
	out := Layout{ID: id, Covers: append([]int{}, body.Covers...), Layout: make([]Row, len(body.Layout))}
	if len(out.Covers) > maxCovers {
		return Layout{}, fmt.Sprintf("An album can have at most %d covers, not %d.", maxCovers, len(out.Covers))
	}
	if len(body.Layout) > maxRows {
		return Layout{}, fmt.Sprintf("An album's layout can have at most %d rows, not %d.", maxRows, len(body.Layout))
	}
	var placed []int
	for i, row := range body.Layout {
		out.Layout[i] = Row{TextAbove: strings.TrimSpace(row.TextAbove), Photos: append([]int{}, row.Photos...), TextBelow: strings.TrimSpace(row.TextBelow)}
		if problem := rowProblem(i+1, out.Layout[i]); problem != "" {
			return Layout{}, problem
		}
		placed = append(placed, row.Photos...)
	}
	if problem := idsProblem(out.Covers, "the covers"); problem != "" {
		return Layout{}, problem
	}
	if problem := idsProblem(placed, "the layout"); problem != "" {
		return Layout{}, problem
	}
	return out, ""
}

// rowProblem is why row, the layout's nth, can't be saved: it has too many photos, too much text,
// or nothing in it; "" when it can.
func rowProblem(n int, row Row) string {
	if len(row.Photos) > maxRowPhotos {
		return fmt.Sprintf("Row %d has %d photos; a row can have at most %d.", n, len(row.Photos), maxRowPhotos)
	}
	if len(row.Photos) == 0 && row.TextAbove == "" && row.TextBelow == "" {
		return fmt.Sprintf("Row %d has no photos and no text.", n)
	}
	if utf8.RuneCountInString(row.TextAbove) > maxRowTextChars || utf8.RuneCountInString(row.TextBelow) > maxRowTextChars {
		return fmt.Sprintf("Row %d has text longer than %d characters.", n, maxRowTextChars)
	}
	return ""
}

// idsProblem is why ids, the photos in where such as "the covers", can't be saved: one isn't a
// photo ID, a whole number from 1, or one is there twice; "" when they can.
func idsProblem(ids []int, where string) string {
	for i, id := range ids {
		if id < 1 {
			return fmt.Sprintf("%d in %s isn't a photo ID.", id, where)
		}
		if slices.Contains(ids[:i], id) {
			return fmt.Sprintf("Photo %d is in %s twice.", id, where)
		}
	}
	return ""
}

// withoutPhoto takes a deleted photo out of an album's covers and rows, dropping a row left with
// neither photos nor text.
func withoutPhoto(entry json.RawMessage, photo plugin.DeletedPhoto) (any, bool) {
	var l Layout
	if photo.ID == 0 || json.Unmarshal(entry, &l) != nil {
		return nil, false
	}
	covers, changed := plugin.WithoutID(l.Covers, photo.ID)
	rows := make([]Row, 0, len(l.Layout))
	for _, row := range l.Layout {
		photos, removed := plugin.WithoutID(row.Photos, photo.ID)
		changed = changed || removed
		if len(photos) > 0 || row.TextAbove != "" || row.TextBelow != "" {
			rows = append(rows, Row{TextAbove: row.TextAbove, Photos: photos, TextBelow: row.TextBelow})
		}
	}
	return Layout{ID: l.ID, Covers: append([]int{}, covers...), Layout: rows}, changed
}
