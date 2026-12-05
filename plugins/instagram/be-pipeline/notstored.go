package instagram

import (
	"strings"
	"time"
	"unicode/utf8"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// NotStoredKind is the days something went up on Instagram whose photo isn't stored in the photo
// data, such as a reel, so the calendar shows the day as taken: one file per day,
// instagram-notstored/<day>.json, which Commit combines into INSTAGRAMNOTSTORED.json.
var NotStoredKind = plugin.DataKind{
	Key: "instagramnotstored", Name: "Not Stored post", Folder: ID + "-notstored", AllFile: "INSTAGRAMNOTSTORED.json",
}

// maxNote is the most characters a Not Stored post's note keeps.
const maxNote = 200

// NotStoredPost is a day something went up on Instagram whose photo isn't stored.
type NotStoredPost struct {
	// ID is the day, as YYYY-MM-DD, which is also the file's name.
	ID string `json:"id"`
	// Day is the same day, for the calendar to read.
	Day string `json:"day"`
	// Note says what went up, such as "Reel from the ferry"; "" for none.
	Note string `json:"note"`
}

// validNotStoredPost is the post with the path's day as it's saved, its note trimmed, or why it
// can't be.
func validNotStoredPost(p NotStoredPost, day string) (NotStoredPost, string) {
	out := NotStoredPost{ID: day, Day: day, Note: strings.TrimSpace(p.Note)}
	if _, err := time.Parse(time.DateOnly, day); err != nil {
		return out, "Name a Not Stored post by its day, such as 2026-11-10."
	}
	if utf8.RuneCountInString(out.Note) > maxNote {
		return out, "Keep the note to 200 characters."
	}
	return out, ""
}
