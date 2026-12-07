package appearance

import (
	"fmt"
	"regexp"
	"slices"
	"strings"
	"unicode/utf8"
)

// The most characters of the site's name and of a logo's link, and the most pixels on a logo's
// edge.
const (
	maxSiteName = 80
	maxLogoLink = 500
	maxLogoEdge = 20000
)

// logoLink is a logo's link as the look file keeps it: an https link with nothing that could end
// an HTML attribute.
var logoLink = regexp.MustCompile(`^https://[^\s"'<>]+$`)

// The places the homepage can put the showing photo's name, the sides its name and tiles can
// line up on, and the places its tiles can go; the first of each is the usual one.
var (
	PhotoNamePlaces = []string{"bottom-left", "bottom-center", "bottom-right", "top-left", "off"}
	Aligns          = []string{"center", "left", "right"}
	TilesPlaces     = []string{"under-title", "top", "bottom"}
)

// Logo is the site's logo: a picture in R2, put there by POST /appearance/logo, which the
// homepage shows in place of the site's name.
type Logo struct {
	// URL is the picture's public link.
	URL string `json:"url"`
	// Width and Height are its size in pixels.
	Width  int `json:"width"`
	Height int `json:"height"`
}

// Homepage is how the portfolio's homepage is laid out. A part left "" keeps its usual place.
type Homepage struct {
	// PhotoName is one of PhotoNamePlaces: where the showing photo's name goes, or "off".
	PhotoName string `json:"photoName,omitempty"`
	// Align is one of Aligns: the side the site's name and tiles line up on.
	Align string `json:"align,omitempty"`
	// Tiles is one of TilesPlaces: where the feature tiles go.
	Tiles string `json:"tiles,omitempty"`
}

// validLogo is the logo with its link trimmed, or the message saying what's wrong with it. Nil
// stays nil.
func validLogo(l *Logo) (*Logo, string) {
	if l == nil {
		return nil, ""
	}
	out := Logo{URL: strings.TrimSpace(l.URL), Width: l.Width, Height: l.Height}
	if len(out.URL) > maxLogoLink || !logoLink.MatchString(out.URL) {
		return nil, "Upload the logo again: its link isn't an https link."
	}
	if out.Width < 1 || out.Height < 1 || out.Width > maxLogoEdge || out.Height > maxLogoEdge {
		return nil, "Upload the logo again: its size is missing."
	}
	return &out, ""
}

// validHomepage is the homepage layout, or the message naming the part that isn't one of its
// choices. Nil stays nil.
func validHomepage(h *Homepage) (*Homepage, string) {
	if h == nil {
		return nil, ""
	}
	parts := []struct {
		what, value string
		choices     []string
	}{
		{"place for the photo's name", h.PhotoName, PhotoNamePlaces},
		{"side for the homepage's name", h.Align, Aligns},
		{"place for the homepage's tiles", h.Tiles, TilesPlaces},
	}
	for _, p := range parts {
		if p.value != "" && !slices.Contains(p.choices, p.value) {
			return nil, fmt.Sprintf("Pick a %s from: %s.", p.what, strings.Join(p.choices, ", "))
		}
	}
	out := *h
	return &out, ""
}

// validSite is out with a's site name, logo and homepage layout checked and added, or the
// message saying what's wrong.
func validSite(out, a Appearance) (Appearance, string) {
	out.SiteName = strings.TrimSpace(a.SiteName)
	if utf8.RuneCountInString(out.SiteName) > maxSiteName {
		return out, fmt.Sprintf("Keep the site's name to %d characters.", maxSiteName)
	}
	var problem string
	if out.Logo, problem = validLogo(a.Logo); problem != "" {
		return out, problem
	}
	out.Homepage, problem = validHomepage(a.Homepage)
	return out, problem
}
