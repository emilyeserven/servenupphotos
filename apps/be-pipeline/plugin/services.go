package plugin

import (
	"context"
	"image"
	"net/http"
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
	// Original reads the original JPEG at key from R2, turned upright from
	// its EXIF orientation. A failure is a *Failure saying what went wrong,
	// such as a photo that isn't in the bucket or isn't a JPEG.
	Original(ctx context.Context, key string) (image.Image, error)
	// SavedFaces are the areas pixelated on every version of the original
	// at key, as saved with its Square Thumbnail in R2: none when its
	// versions aren't pixelated. A failure is a *Failure saying what went
	// wrong.
	SavedFaces(ctx context.Context, key string) (Faces, error)
}

// Repo is the GitHub repository from Settings, as GitHub.Repo answers it.
type Repo struct {
	// Name is the repository as owner/name.
	Name string
	// Branch is its base branch: the one Settings names, or the repository's
	// default branch when Settings names none.
	Branch string
	// PhotoDataTitle is the title of the photo data pull request, which
	// Commit opens, so a plugin can tell its merges from code changes.
	PhotoDataTitle string
}

// GitHub reads the GitHub repository from Settings with the token saved
// there. A failure is a *Failure with a message for the page, such as a
// repository not written as owner/name, no token, or GitHub's own answer.
type GitHub interface {
	// Repo is the repository from Settings and its base branch.
	Repo(ctx context.Context) (Repo, error)
	// Get reads path, under the repository's API URL (such as
	// "/commits?sha=main"), into out, and answers GitHub's response headers,
	// such as its Link to a next page. doing says what it read, for a
	// failure's message, such as "reading the branch's commits". It only
	// reads.
	Get(ctx context.Context, path, doing string, out any) (http.Header, error)
}
