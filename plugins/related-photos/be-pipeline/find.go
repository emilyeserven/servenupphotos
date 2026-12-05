package relatedphotos

import (
	"cmp"
	"encoding/json"
	"slices"
	"strings"
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// minScore is the lowest score a photo needs to count as like another, such as one shared tag.
const minScore = 3.0

// Similarity weights: how much each thing two photos have in common adds to their score.
const (
	tagWeight     = 3.0 // each tag both have
	genreWeight   = 2.0 // each genre both have
	albumWeight   = 2.0 // each album both are in
	cityWeight    = 2.0 // the same city
	countryWeight = 1.0 // the same country, when not the same city
	dayWeight     = 2.0 // taken on the same day
	colorWeight   = 6.0 // times how much of both photos is the same colors (0 to 1)
)

// shadeNames are the shades a photo's blacks, grays and whites are split into, dark to light, as
// the portfolio's Color page splits them.
var shadeNames = []string{"black", "dark gray", "gray", "light gray", "white"}

// exifDate is how EXIF writes when a photo was taken, such as "2016:12:16 09:27:41".
const exifDate = "2006:01:02 15:04:05"

// photo is what Find related photos compares of a photo file.
type photo struct {
	id                   int
	hasImage             bool
	tags, genres, albums []string
	city, country, taken string
	// colors is how much of the photo is each hue bucket and shade, 0 to 1.
	colors map[string]float64
}

// photoFields is the part of a photo file Find related photos reads.
type photoFields struct {
	ID                           int
	Width, Height                int
	Images                       map[string]any
	Colors                       *colorData
	Albums, Tags, Genres         []string
	City, CustomCity             *string
	Country, CustomCountry       *string
	CreateDate, CustomCreateDate *string
}

// colorData is a photo's "colors": its hue buckets and its neutral lightness histogram.
type colorData struct {
	Buckets []struct {
		Name  string  `json:"name"`
		Share float64 `json:"share"`
	} `json:"buckets"`
	Neutrals struct {
		Histogram []struct {
			From  float64 `json:"from"`
			Share float64 `json:"share"`
		} `json:"histogram"`
	} `json:"neutrals"`
}

// readPhotos is the photo files that can be read and have an ID, as Find related photos compares
// them.
func readPhotos(files []json.RawMessage) []photo {
	var out []photo
	for _, raw := range files {
		var f photoFields
		if json.Unmarshal(raw, &f) != nil || f.ID < 1 {
			continue
		}
		out = append(out, photo{
			id: f.ID, hasImage: hasAnyImage(f), tags: f.Tags, genres: f.Genres, albums: f.Albums,
			city:    strings.ToLower(plugin.FirstText(f.CustomCity, f.City)),
			country: strings.ToLower(plugin.FirstText(f.CustomCountry, f.Country)),
			taken:   plugin.FirstText(f.CustomCreateDate, f.CreateDate),
			colors:  colorShares(f.Colors),
		})
	}
	return out
}

// hasAnyImage is whether the photo has a size and a resized version, which is all the
// portfolio's viewer can show.
func hasAnyImage(f photoFields) bool {
	if f.Width <= 0 || f.Height <= 0 {
		return false
	}
	for _, v := range f.Images {
		if s, ok := v.(string); ok && s != "" {
			return true
		}
	}
	return false
}

// colorShares is how much of the photo is each hue bucket and shade, as the portfolio's Color
// page reads them.
func colorShares(colors *colorData) map[string]float64 {
	out := map[string]float64{}
	if colors == nil {
		return out
	}
	for _, b := range colors.Buckets {
		out[b.Name] += b.Share
	}
	for _, bin := range colors.Neutrals.Histogram {
		out[shadeOf(bin.From)] += bin.Share
	}
	return out
}

// shadeOf is the shade a CIELAB lightness falls in, each a fifth of 0 to 100.
func shadeOf(lightness float64) string {
	return shadeNames[min(len(shadeNames)-1, max(0, int(lightness/20)))]
}

// scored is another photo and how like the one being compared it is.
type scored struct {
	p     photo
	score float64
}

// similarIDs is the IDs of the photos most like p among all, best first: up to maxRelated photos
// with images that score at least minScore. Ties go to the photo taken closest in time, then the
// lower ID.
func similarIDs(p photo, all []photo) []int {
	var found []scored
	for _, other := range all {
		if other.id == p.id || !other.hasImage {
			continue
		}
		if score := similarity(p, other); score >= minScore {
			found = append(found, scored{other, score})
		}
	}
	slices.SortStableFunc(found, func(a, b scored) int {
		return cmp.Or(
			cmp.Compare(b.score, a.score),
			cmp.Compare(timeApart(p, a.p), timeApart(p, b.p)),
			cmp.Compare(a.p.id, b.p.id),
		)
	})
	ids := []int{}
	for _, s := range found[:min(len(found), maxRelated)] {
		ids = append(ids, s.p.id)
	}
	return ids
}

// similarity is how alike two photos are: the weighted sum of what they have in common.
func similarity(a, b photo) float64 {
	return sharedCount(a.tags, b.tags)*tagWeight +
		sharedCount(a.genres, b.genres)*genreWeight +
		sharedCount(a.albums, b.albums)*albumWeight +
		placeScore(a, b) +
		sameDayScore(a, b) +
		colorOverlap(a.colors, b.colors)*colorWeight
}

// sharedCount is how many different IDs a and b both have.
func sharedCount(a, b []string) float64 {
	n := 0
	seen := map[string]bool{}
	for _, id := range a {
		if !seen[id] && slices.Contains(b, id) {
			n++
		}
		seen[id] = true
	}
	return float64(n)
}

// placeScore is the score for being taken in the same city, or else the same country. Two
// unknown places aren't the same.
func placeScore(a, b photo) float64 {
	if a.city != "" && a.city == b.city {
		return cityWeight
	}
	if a.country != "" && a.country == b.country {
		return countryWeight
	}
	return 0
}

// sameDayScore is the score for being taken on the same calendar day.
func sameDayScore(a, b photo) float64 {
	if day(a.taken) != "" && day(a.taken) == day(b.taken) {
		return dayWeight
	}
	return 0
}

// day is the "2016:12:16" of a date like "2016:12:16 09:27:41", or "".
func day(date string) string {
	d, _, _ := strings.Cut(date, " ")
	return d
}

// timeApart is how far apart two photos were taken, or 0 when either date can't be read, so
// those tie.
func timeApart(a, b photo) time.Duration {
	at, aerr := time.Parse(exifDate, a.taken)
	bt, berr := time.Parse(exifDate, b.taken)
	if aerr != nil || berr != nil {
		return 0
	}
	return max(at.Sub(bt), bt.Sub(at))
}

// colorOverlap is how much of the two photos is the same colors, from 0 to 1: for each color, the
// smaller of the two photos' shares, added up.
func colorOverlap(a, b map[string]float64) float64 {
	sum := 0.0
	for color, share := range a {
		sum += min(share, b[color])
	}
	return sum
}

// foundFiles is the files Find related photos saves: for each photo, its file with Similar set to
// the photos most like it, by file ID, leaving out the ones whose list is already that and the
// ones with nothing to save yet.
func foundFiles(photos []photo, saved map[int]Related) map[string]any {
	out := map[string]any{}
	for _, p := range photos {
		before, ok := saved[p.id]
		if !ok {
			before = emptyRelated(p.id)
		}
		ids := similarIDs(p, photos)
		if slices.Equal(ids, before.Similar) {
			continue
		}
		after := before
		after.Similar = ids
		out[fileID(p.id)] = after
	}
	return out
}
