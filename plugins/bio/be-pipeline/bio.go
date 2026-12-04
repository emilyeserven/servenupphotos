package bio

import (
	"encoding/json"
	"fmt"
	"slices"
	"strings"
	"unicode/utf8"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// FileID is the ID of the one bio file, bio/bio.json.
const FileID = "bio"

// Kind is the bio's kind of photo data file: one file, bio/bio.json, which Commit combines into
// ALLBIO.json, and which a deleted photo is taken off.
var Kind = plugin.DataKind{Key: "bio", Name: "bio", Folder: "bio", AllFile: "ALLBIO.json", WithoutPhoto: withoutPhoto}

// The most characters of the bio's text and of a self-portrait's alt text,
// the most photos it can have, and the longest link or photo path it keeps.
const (
	maxText      = 20000
	maxAlt       = 1000
	maxPhotos    = 200
	maxLinkChars = 500
)

// Bio is the bio file: the bio the portfolio will show about the
// photographer, written in Markdown, with its photos in order.
type Bio struct {
	// ID is always FileID: there's one bio.
	ID string `json:"id"`
	// Text is the bio itself, in Markdown.
	Text string `json:"text"`
	// Photos are the bio's photos, in the order the page shows them: the
	// portfolio's own photos and self-portraits, mixed.
	Photos []Photo `json:"photos"`
}

// Photo is one photo on the bio: either one of the portfolio's photos, by
// its file's path, or a self-portrait that's only on the bio.
type Photo struct {
	// Photo is the path of the portfolio photo's JSON file, or "" for a
	// self-portrait.
	Photo string `json:"photo,omitempty"`
	// Portrait is the self-portrait, or nil for a portfolio photo.
	Portrait *Portrait `json:"portrait,omitempty"`
}

// Portrait is a self-portrait uploaded for the bio alone: it isn't a photo
// file, so no other page of the portfolio shows it.
type Portrait struct {
	// Image is the link in R2 of the version the bio shows, at most 1800px
	// on its long edge.
	Image string `json:"image"`
	// Small is the link in R2 of the version at most 500px on its long edge.
	Small string `json:"small"`
	// Width and Height are Image's size in pixels.
	Width  int `json:"width"`
	Height int `json:"height"`
	// Alt is the self-portrait's alt text, or "".
	Alt string `json:"alt"`
}

// valid checks b and returns it as it will be saved, with its photos'
// paths, links and alt texts trimmed, or the message saying what's wrong.
func valid(b Bio) (Bio, string) {
	out := Bio{ID: strings.TrimSpace(b.ID), Text: b.Text}
	if out.ID != FileID {
		return out, fmt.Sprintf("The bio's ID is %q.", FileID)
	}
	if utf8.RuneCountInString(out.Text) > maxText {
		return out, fmt.Sprintf("Keep the bio to %d characters.", maxText)
	}
	if len(b.Photos) > maxPhotos {
		return out, fmt.Sprintf("The bio can have up to %d photos.", maxPhotos)
	}
	out.Photos = make([]Photo, 0, len(b.Photos))
	seen := map[string]bool{}
	for i, photo := range b.Photos {
		p, key, problem := validPhoto(photo, i+1)
		if problem != "" {
			return out, problem
		}
		if seen[key] {
			return out, fmt.Sprintf("Photo %d is on the bio twice.", i+1)
		}
		seen[key] = true
		out.Photos = append(out.Photos, p)
	}
	return out, ""
}

// validPhoto checks the bio's photo n, and returns it trimmed with what
// tells it from the others: its path, or its self-portrait's link.
func validPhoto(photo Photo, n int) (Photo, string, string) {
	path := strings.TrimSpace(photo.Photo)
	if (path == "") == (photo.Portrait == nil) {
		return photo, "", fmt.Sprintf("Photo %d needs either a portfolio photo or a self-portrait.", n)
	}
	if photo.Portrait == nil {
		if len(path) > maxLinkChars {
			return photo, "", fmt.Sprintf("Photo %d names a photo file that's too long.", n)
		}
		return Photo{Photo: path}, path, ""
	}
	p := *photo.Portrait
	p.Image, p.Small, p.Alt = strings.TrimSpace(p.Image), strings.TrimSpace(p.Small), strings.TrimSpace(p.Alt)
	if !isWebLink(p.Image) || !isWebLink(p.Small) || len(p.Image) > maxLinkChars || len(p.Small) > maxLinkChars {
		return photo, "", fmt.Sprintf("Self-portrait %d needs the links of its two versions.", n)
	}
	if p.Width <= 0 || p.Height <= 0 {
		return photo, "", fmt.Sprintf("Self-portrait %d needs its size.", n)
	}
	if utf8.RuneCountInString(p.Alt) > maxAlt {
		return photo, "", fmt.Sprintf("Keep self-portrait %d's alt text to %d characters.", n, maxAlt)
	}
	return Photo{Portrait: &p}, p.Image, ""
}

// isWebLink reports a link starting with https:// or http://, as the R2
// Public URL in Settings may.
func isWebLink(link string) bool {
	return strings.HasPrefix(link, "https://") || strings.HasPrefix(link, "http://")
}

// withoutPhoto takes a deleted photo off the bio file entry, reporting
// whether it was on it.
func withoutPhoto(entry json.RawMessage, photo plugin.DeletedPhoto) (any, bool) {
	var b Bio
	if json.Unmarshal(entry, &b) != nil {
		return nil, false
	}
	n := len(b.Photos)
	b.Photos = slices.DeleteFunc(b.Photos, func(p Photo) bool { return p.Photo == photo.File })
	return b, len(b.Photos) != n
}
