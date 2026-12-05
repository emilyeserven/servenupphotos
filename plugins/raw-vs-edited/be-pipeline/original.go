package rawvsedited

import (
	"encoding/json"
	"strconv"
	"strings"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// Kind is the Raw vs Edited plugin's kind of photo data file: one file per photo with an unedited
// original, raw-vs-edited/<photo ID>.json, which Commit combines into RAWVSEDITED.json. Deleting
// the photo removes its file and deletes the original's images from R2 with the photo's own.
var Kind = plugin.DataKind{
	Key: "rawvsedited", Name: "unedited original", Folder: ID, AllFile: "RAWVSEDITED.json",
	WithoutPhoto:  withoutPhoto,
	OriginalImage: originalImage,
}

// Original is one photo's unedited original, as its file saves it: the JPEG uploaded on the
// Photo page, its size, its resized versions and how the portfolio shows it.
type Original struct {
	// ID is the photo's ID, which is also the file's name.
	ID int `json:"id"`
	// File is the original's own file name, such as "DSCF4800.jpg".
	File *string `json:"file,omitempty"`
	// Width and Height are its size in pixels, turned upright.
	Width  *float64 `json:"width"`
	Height *float64 `json:"height"`
	// Images are its JPEG ("full"), R2 key ("key") and resized versions, by version name.
	Images map[string]any `json:"images"`
	// ShowOnPortfolio is whether the portfolio's Raw vs Edited page shows it.
	ShowOnPortfolio bool `json:"showOnPortfolio,omitempty"`
	// Crop is the part of it the edit shows, when the edit was cropped.
	Crop json.RawMessage `json:"crop,omitempty"`
	// Faces are the areas pixelated on its own versions, in its own pixels.
	Faces json.RawMessage `json:"faces,omitempty"`
	// MatchedFaces are the photo's own areas as they were when Faces were last saved.
	MatchedFaces json.RawMessage `json:"matchedFaces,omitempty"`
}

// key is the original's R2 key, or "" when it has none.
func (o Original) key() string {
	k, _ := o.Images["key"].(string)
	return strings.TrimSpace(k)
}

// fileID is the name of the photo's file, its ID, such as "12".
func fileID(id int) string {
	return strconv.Itoa(id)
}

// readOriginal is the file entry, or false when it can't be read.
func readOriginal(entry json.RawMessage) (Original, bool) {
	var o Original
	return o, json.Unmarshal(entry, &o) == nil && o.ID > 0
}

// withoutPhoto removes the deleted photo's own file: an original belongs to one photo, so no other
// file names it.
func withoutPhoto(entry json.RawMessage, photo plugin.DeletedPhoto) (any, bool) {
	o, ok := readOriginal(entry)
	return nil, ok && photo.ID != 0 && o.ID == photo.ID
}

// originalImage is the R2 key of the deleted photo's original, when entry is its file.
func originalImage(entry json.RawMessage, photo plugin.DeletedPhoto) string {
	o, ok := readOriginal(entry)
	if !ok || photo.ID == 0 || o.ID != photo.ID {
		return ""
	}
	return o.key()
}
