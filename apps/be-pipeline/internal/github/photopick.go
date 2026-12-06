package github

import (
	"cmp"
	"encoding/json"
	"path"
	"slices"
	"strings"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// maxBulkTagPhotos is the most photos a pick for an LLM prompt (Bulk
// tagging's, Album Suggestions', …) takes at a time.
const maxBulkTagPhotos = 50

// defaultBulkTagPhotos is how many photos a pick takes when it doesn't say.
const defaultBulkTagPhotos = 5

// bulkTagCount is count kept between 1 and maxBulkTagPhotos, or
// defaultBulkTagPhotos when it isn't set.
func bulkTagCount(count int) int {
	if count <= 0 {
		return defaultBulkTagPhotos
	}
	return min(count, maxBulkTagPhotos)
}

// BulkTagPhoto is one photo a pick picked for an LLM prompt, as
// plugin.PhotoGroups' Pick answers it: its file, its JSON for the prompt and
// why it goes with the first one.
type BulkTagPhoto = plugin.PickedPhoto

// bulkPhoto is what a pick compares of a photo file.
type bulkPhoto struct {
	file    photoFile
	name    string
	albums  []string
	tags    []string
	genres  []string
	places  []string
	city    string
	country string
	// date is when it was taken, as "2016:12:16 09:27:41".
	date string
}

// readBulkPhoto reads what a pick compares from f, a readable photo file.
func readBulkPhoto(f photoFile) bulkPhoto {
	var data struct {
		Albums                       []string
		Places                       []struct{ ID string }
		City, CustomCity             *string
		Country, CustomCountry       *string
		CreateDate, CustomCreateDate *string
	}
	_ = json.Unmarshal(f.pageData(), &data)
	p := bulkPhoto{
		file: f, name: strings.TrimSuffix(path.Base(f.path), path.Ext(f.path)), albums: data.Albums, tags: f.listed[Tags.Folder], genres: f.listed[Genres.Folder],
		city:    strings.ToLower(firstText(data.CustomCity, data.City)),
		country: strings.ToLower(firstText(data.CustomCountry, data.Country)),
		date:    firstText(data.CustomCreateDate, data.CreateDate),
	}
	for _, place := range data.Places {
		if place.ID != "" {
			p.places = append(p.places, place.ID)
		}
	}
	return p
}

// firstText is the first of values that has text, trimmed, or "".
var firstText = plugin.FirstText

// relation is how alike two photos are, and in what, as a pick ranks them.
type relation struct {
	score   int
	reasons []string
}

// add counts a shared trait worth points, said as reason.
func (r *relation) add(points int, reason string) {
	r.score += points
	r.reasons = append(r.reasons, reason)
}

// relate is how alike other is to seed: their shared places, city, country,
// genres and date.
func relate(seed, other bulkPhoto) relation {
	var r relation
	for _, id := range shared(seed.places, other.places) {
		r.add(5, "same place: "+id)
	}
	relateLocation(&r, seed, other)
	for _, id := range shared(seed.genres, other.genres) {
		r.add(2, "same genre: "+id)
	}
	relateDate(&r, seed.date, other.date)
	return r
}

// relateLocation counts a shared city, or else a shared country.
func relateLocation(r *relation, seed, other bulkPhoto) {
	switch {
	case seed.city != "" && seed.city == other.city:
		r.add(3, "same city: "+other.city)
	case seed.country != "" && seed.country == other.country:
		r.add(1, "same country: "+other.country)
	}
}

// relateDate counts being taken on the same day, or else in the same month.
func relateDate(r *relation, a, b string) {
	switch {
	case len(a) >= 10 && len(b) >= 10 && a[:10] == b[:10]:
		r.add(3, "taken the same day")
	case len(a) >= 7 && len(b) >= 7 && a[:7] == b[:7]:
		r.add(1, "taken the same month")
	}
}

// shared is the IDs in both a and b, in a's order.
func shared(a, b []string) []string {
	var out []string
	for _, id := range a {
		if id != "" && slices.Contains(b, id) && !slices.Contains(out, id) {
			out = append(out, id)
		}
	}
	return out
}

// BulkTagPickOptions is what a pick of photos for an LLM prompt asks for
// (plugin.PickOptions), such as Bulk Places' or Alt Text's.
type BulkTagPickOptions = plugin.PickOptions

// photosWhere is scan's readable photo files that want keeps, leaving out
// skip's paths, and how many want keeps in all.
func photosWhere(scan baseURLScan, skip []string, want func(bulkPhoto) bool) ([]bulkPhoto, int) {
	var photos []bulkPhoto
	wanted := 0
	for _, f := range scan.files {
		if f.err != "" {
			continue
		}
		p := readBulkPhoto(f)
		if !want(p) {
			continue
		}
		wanted++
		if !slices.Contains(skip, f.path) {
			photos = append(photos, p)
		}
	}
	return photos, wanted
}

// pickFirst is the first count photos in photos by path, one per name.
func pickFirst(photos []bulkPhoto, count int) []BulkTagPhoto {
	sorted := slices.SortedFunc(slices.Values(photos), func(a, b bulkPhoto) int {
		return cmp.Compare(a.file.path, b.file.path)
	})
	var out []BulkTagPhoto
	names := map[string]bool{}
	for _, p := range sorted {
		if len(out) < count && !names[p.name] {
			names[p.name] = true
			out = append(out, bulkTagPhoto(p, nil))
		}
	}
	return out
}

// pickRelated is the first photo in photos by path, then the ones most like
// it, count in all at most.
func pickRelated(photos []bulkPhoto, count int, rate func(seed, other bulkPhoto) relation) []BulkTagPhoto {
	seed := slices.MinFunc(photos, func(a, b bulkPhoto) int {
		return cmp.Compare(a.file.path, b.file.path)
	})
	type ranked struct {
		photo bulkPhoto
		rel   relation
	}
	var others []ranked
	for _, p := range photos {
		if rel := rate(seed, p); p.file.path != seed.file.path && p.name != seed.name && rel.score > 0 {
			others = append(others, ranked{p, rel})
		}
	}
	slices.SortStableFunc(others, func(a, b ranked) int {
		return cmp.Compare(b.rel.score, a.rel.score)
	})
	out := []BulkTagPhoto{bulkTagPhoto(seed, nil)}
	names := map[string]bool{seed.name: true}
	for _, o := range others {
		if len(out) < count && !names[o.photo.name] {
			names[o.photo.name] = true
			out = append(out, bulkTagPhoto(o.photo, o.rel.reasons))
		}
	}
	return out
}

// bulkTagPhoto is p as a pick answers it.
func bulkTagPhoto(p bulkPhoto, related []string) BulkTagPhoto {
	if related == nil {
		related = []string{}
	}
	return BulkTagPhoto{Path: p.file.path, FileURL: p.file.fileURL, Name: p.name, Data: p.file.pageData(), Related: related}
}

// appendUnskipped is photos with p added, unless its path is one of skip.
func appendUnskipped(photos []bulkPhoto, p bulkPhoto, skip []string) []bulkPhoto {
	if slices.Contains(skip, p.file.path) {
		return photos
	}
	return append(photos, p)
}

// batchCount is count kept between 1 and maxBulkTagPhotos, or
// maxBulkTagPhotos when it isn't set, as the Alt Text page picks.
func batchCount(count int) int {
	if count <= 0 {
		return maxBulkTagPhotos
	}
	return min(count, maxBulkTagPhotos)
}
