package plugin

import (
	"context"
)

// SettingsStore keeps a plugin's own settings, such as a token, as one JSON
// value in the settings file under the plugin's ID. The file is owner-only,
// since it holds secrets.
type SettingsStore interface {
	// Read fills into with the plugin's saved settings, leaving it as it is
	// when none are saved yet.
	Read(into any) error
	// Update fills into with the saved settings, calls edit, and saves into
	// when edit returns true, all while no one else can change the file.
	Update(into any, edit func() bool) error
}

// Cut is the part of a photo to keep, as fractions of its width and height
// from its top left corner, and the size in pixels to scale that part to.
type Cut struct {
	X, Y, Width, Height float64
	OutWidth, OutHeight int
}

// Image is a JPEG the be-pipeline put in R2.
type Image struct {
	// URL is its public link.
	URL string `json:"url"`
	// Key is its object key in the bucket.
	Key    string `json:"key"`
	Width  int    `json:"width"`
	Height int    `json:"height"`
}

// Photos is what a plugin can do with the photos in R2, with the R2 settings
// from Settings.
type Photos interface {
	// CutOriginal reads the original JPEG at key, pixelates its saved faces
	// (as on every resized version), cuts out the part cut gives for its
	// width and height, and puts it in the bucket as a JPEG at
	// <folder>/<hash>-<name>.jpg. A failure's message says what went wrong,
	// in words for the page.
	CutOriginal(ctx context.Context, key, folder, name string, quality int, cut func(width, height int) Cut) (Image, error)
}
