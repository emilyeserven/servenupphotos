package plugin

import (
	"context"
	"encoding/json"
	"errors"
	"log/slog"
	"net/http"
)

// DataKind is a kind of photo data file a plugin keeps in the data folder,
// one JSON file per entry, which Commit combines into AllFile in the photo
// data pull request like the host's own kinds. A plugin's kinds are combined,
// read and cleaned up whether the plugin is on or off, so switching it off
// never drops its committed files from the next Commit.
//
// > Frontend analogy: it's like a feature module adding its own slice to a
// shared store: the store keeps the slice's data even while the feature's
// pages are hidden.
type DataKind struct {
	// Key is the kind's key in the API's answers (GET /photos/combined,
	// GET /inflight) and in Commit's counts, such as "bio". It's unique
	// across the host's kinds and every plugin's.
	Key string
	// Name is the kind's singular name, as an error message shows it, such
	// as "bio".
	Name string
	// Folder is the data folder's subfolder of the kind's files, such as
	// "bio". scripts/data-kinds.json lists it with the plugin's ID, for the
	// "Combine photo data" workflow and `pnpm photos:local`.
	Folder string
	// AllFile is the combined list of the kind's files, such as
	// "ALLBIO.json".
	AllFile string
	// Baked are the names of the files the plugin's Commit bakes into the
	// kind's folder (see CommitResult), such as "TRIPLINES.geo.json". They
	// aren't the kind's files, so they're left out of AllFile and of List.
	// May be nil.
	Baked []string
	// WithoutPhoto takes a photo being deleted out of one of the kind's
	// files, given as saved, returning the file as it should be saved and
	// true, or false when the file doesn't name the photo. A nil file with
	// true removes the file, as for a file that belongs to the photo, such
	// as its unedited original. May be nil when the kind never names a photo.
	WithoutPhoto func(entry json.RawMessage, photo DeletedPhoto) (cleaned any, changed bool)
	// OriginalImage is the R2 key of the unedited original one of the kind's
	// files keeps for a photo being deleted, given the file as saved, or ""
	// when it keeps none for that photo. Deleting the photo deletes that
	// image and its resized versions from R2 with the photo's own. May be nil
	// when the kind keeps no images.
	OriginalImage func(entry json.RawMessage, photo DeletedPhoto) string
	// Clash checks a file being saved against the kind's other files, as
	// they'll be at the next Commit, such as a Photo Set taking a photo that
	// another set already has. It returns "" when the file may be saved, or
	// the message Data.Save answers with as a 409. It's given the file as
	// JSON, and is checked in the same step as the save, so two saves can't
	// both pass it. May be nil when the kind's files never clash.
	Clash func(entry json.RawMessage, others []json.RawMessage) string
	// InUse checks a file being removed against the kind's other files, as
	// they'll be at the next Commit, such as a graph preset group that still
	// has presets in it. It returns "" when the file may be removed, or the
	// message Data.Delete answers with as a 409. It's given the file's ID,
	// and is checked in the same step as the removal. May be nil when any
	// file may be removed.
	InUse func(id string, others []json.RawMessage) string
	// ListsPhotos makes each of the kind's files list its photos by ID in
	// "photos", as a genre's or a tag's does, in place of each photo file
	// listing the files. The host gives every photo file it answers with (to
	// the pages and to Data.Photos) the IDs of the files that list it under
	// the kind's Folder, such as "genres"; when a page saves a photo with that
	// key, it takes the key out of the photo file and saves the kind's files
	// instead, and deleting a photo takes it out of them.
	//
	// > Frontend analogy: a join kept on the other side. The photo still
	// "has" genres in every answer, like a selector joining two slices, but
	// the stored list is on each genre, the way a playlist lists its songs.
	ListsPhotos bool
	// PhotoKey makes each of the kind's files one photo's value of that key,
	// such as "places", in place of the photo file holding it: the file is
	// named by the photo's ID (<folder>/<photo id>.json) and is
	// { "id": <photo id>, "<PhotoKey>": [...] }, a list. The host gives every
	// photo file it answers with (to the pages and to Data.Photos) the key
	// from the photo's file, or an empty list; when a page saves a photo with
	// that key, it takes the key out of the photo file and saves the kind's
	// file instead, removing it when the list is empty. Deleting a photo
	// removes its file. "" for a kind that doesn't hold a photo's key.
	//
	// > Frontend analogy: a field split out of a record into a table of its
	// own keyed by the record's ID, with a selector that joins it back, so
	// components still read photo.places.
	PhotoKey string
	// PhotoValue makes a PhotoKey kind's files hold one value under the key,
	// such as a photo's "customLens", the ID of the custom lens picked for it,
	// rather than a list: a photo with no file reads as null, and saving null
	// removes its file.
	PhotoValue bool
	// HidesPhoto is the IDs of the photos one of the kind's files keeps off
	// the portfolio, or none, such as the photos that lost in a compare
	// group, whose images may be gone from R2. Commit leaves every photo a
	// file hides out of ALLPHOTOS.json whether the plugin is on or not, since
	// switching it off leaves its files as they are. It's given the file as
	// JSON. May be nil when the kind hides no photo.
	HidesPhoto func(entry json.RawMessage) []int
}

// DeletedPhoto is a photo being deleted, as a DataKind's files may name it.
type DeletedPhoto struct {
	// File is the path of its photo JSON file, such as
	// "data/photos/img-0001.json".
	File string
	// ID is its numeric ID, or 0 when its file has none.
	ID int
}

// Data saves a plugin's own data files as changes waiting for Commit, with
// the GitHub settings from Settings.
type Data interface {
	// Save saves entry as <folder>/<id>.json in the data folder, new or
	// replacing the one there, as a change waiting for Commit. folder must be
	// one of the plugin's own DataKinds. The result is what the host's save
	// routes answer (the path, the file as saved and before, and whether it
	// changed), for WriteResult.
	Save(ctx context.Context, folder, id string, entry any) (any, error)
	// Delete removes <folder>/<id>.json from the data folder as a change
	// waiting for Commit, such as when a person's list is removed on the
	// plugin's page. It's never called because a plugin is switched off: a
	// plugin's files stay as they are while it's off. The result is what the
	// host's delete routes answer, for WriteResult; a file that isn't there is
	// a *Failure with status 404.
	Delete(ctx context.Context, folder, id string) (any, error)
	// List is every readable file in folder as the next Commit will have
	// them (the pull request's files with the changes waiting for Commit
	// over them), such as to check that a new file doesn't clash with
	// another before Save. folder is one of the plugin's own DataKinds, or
	// another kind's to read, such as the places the Trips plugin finds
	// photos' spots with.
	List(ctx context.Context, folder string) ([]json.RawMessage, error)
	// SaveAll saves each of entries as <folder>/<key>.json, as Save does,
	// all in one step, such as every photo's related photos at once. Files
	// that already have that content are left as they are, and a nil entry
	// removes its file, such as a compare group left with no photos. The result is
	// what the host's bulk saves answer (the files that changed, before and
	// after, and how many as "saved"), for WriteResult.
	SaveAll(ctx context.Context, folder string, entries map[string]any) (any, error)
	// Photos is every photo file that can be read, as the next Commit will
	// have them, such as to compare their tags, each with the IDs of the
	// files that list it under each ListsPhotos kind's folder, such as
	// "genres" and "tags". It changes nothing.
	Photos(ctx context.Context) ([]json.RawMessage, error)
	// TakenNames is every ID and name the albums, tags and the switched-on
	// plugins' groups (their Plugin.TakenNames) have, lowercased and trimmed,
	// each with why it's taken, such as "an album has that name", as the
	// next Commit will have them, so a plugin making a group in the one
	// namespace they share, such as a genre, can refuse a name that's taken.
	// The plugin's own names are in it too.
	TakenNames(ctx context.Context) (map[string]string, error)
}

// PictureSize is one WEBP version Pictures.Upload makes of a picture.
type PictureSize struct {
	// Suffix goes after the picture's name in its key, such as "-small";
	// "" for none.
	Suffix string
	// MaxEdge is the most pixels on the version's long edge.
	MaxEdge int
	// Quality is its WEBP quality, 1 to 100.
	Quality int
}

// Picture is where Pictures.Upload put a picture's versions in R2.
type Picture struct {
	// Links is each version's public link, in the order of the sizes asked
	// for.
	Links []string
	// Width and Height are the first version's size in pixels.
	Width, Height int
}

// Pictures puts pictures uploaded from the pipeline, such as a
// self-portrait, in R2, with the R2 settings from Settings.
type Pictures interface {
	// Upload reads the picture in the "image" part of r's multipart body,
	// turns it upright, makes a WEBP version for each of sizes and puts them
	// in the bucket as <folder>/<hash>-<name><suffix>.webp. The picture as
	// uploaded isn't kept, so nothing from its EXIF ends up in the bucket.
	// When it can't, it answers the request itself, as the host's uploads
	// do, and returns false.
	Upload(ctx context.Context, w http.ResponseWriter, r *http.Request, folder string, sizes []PictureSize) (Picture, bool)
	// UploadOriginal reads the picture in the "image" part of r's multipart
	// body and puts it in the bucket as it is, at
	// <folder>/originals/<hash>-<name>.<ext>, for crops to be cut from with
	// Crop. When it can't, it answers the request itself and returns false.
	UploadOriginal(ctx context.Context, w http.ResponseWriter, r *http.Request, folder string) (Original, bool)
	// Crop cuts crop out of the picture at original, the public link of an
	// original UploadOriginal put in the bucket (under any folder's
	// originals/), scales it to size and puts it in the bucket as
	// <folder>/<hash>-<name>.webp. When it can't, it answers the request
	// itself, as the host's uploads do, and returns false.
	Crop(ctx context.Context, w http.ResponseWriter, original, folder string, crop Crop, size CropSize) (Cropped, bool)
}

// Box is a box in a picture, as fractions of its width and height.
type Box struct {
	X      float64 `json:"x"`
	Y      float64 `json:"y"`
	Width  float64 `json:"width"`
	Height float64 `json:"height"`
}

// Original is where Pictures.UploadOriginal put a picture in R2, as it was
// uploaded, for crops to be cut from.
type Original struct {
	// Key is its object key in the bucket, such as
	// "gear-photos/originals/1a2b3c4d5e6f-x-t5.png".
	Key string `json:"key"`
	// URL is its public link.
	URL string `json:"url"`
	// Width and Height are its size upright, in pixels.
	Width  int `json:"width"`
	Height int `json:"height"`
	// Subject is the box around what isn't plain background, such as a
	// product on a store page's white.
	Subject Box `json:"subject"`
}

// Crop is the part of an original that a crop shows, as fractions of the
// original's width and height. It may reach past the original's edges, which
// the crop fills with Fill.
type Crop struct {
	X      float64 `json:"x"`
	Y      float64 `json:"y"`
	Width  float64 `json:"width"`
	Height float64 `json:"height"`
	// Fill is what fills the crop around and behind the picture: "white", or
	// "" to leave it transparent.
	Fill string `json:"fill,omitempty"`
}

// CropSize is the size and WEBP quality Pictures.Crop saves a crop at.
type CropSize struct {
	Width, Height int
	// Quality is the WEBP quality, 1 to 100.
	Quality int
}

// Cropped is where Pictures.Crop put a crop in R2.
type Cropped struct {
	Key string `json:"key"`
	URL string `json:"url"`
}

// Failure is an error a host service answers with its own status and body,
// such as GitHub's answer when a save failed, so WriteResult can answer it
// as the host's routes do.
type Failure struct {
	Status  int
	Message string
	// Body is the JSON answer, with Message in its "message".
	Body any
}

func (f *Failure) Error() string { return f.Message }

// WriteResult answers a call to a host service: result when it went well, a
// *Failure with its own status and body, and any other error as failure,
// logged and answered as a server error.
func WriteResult(w http.ResponseWriter, result any, err error, failure string) {
	var f *Failure
	switch {
	case errors.As(err, &f):
		WriteJSON(w, f.Status, f.Body)
	case err != nil:
		slog.Error("request failed", "message", failure, "err", err)
		WriteError(w, http.StatusInternalServerError, failure)
	default:
		WriteJSON(w, http.StatusOK, result)
	}
}
