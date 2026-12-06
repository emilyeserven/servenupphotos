package trips

import (
	"encoding/json"
	"slices"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// lineWithoutPhoto takes a photo being deleted off a trip line file
// (LinesKind's WithoutPhoto), given as saved, answering the line as it
// should be saved and true, or false when the file isn't a line or doesn't
// name the photo. Stories keep the photo until they're saved again.
func lineWithoutPhoto(entry json.RawMessage, photo plugin.DeletedPhoto) (any, bool) {
	var line TripLine
	if photo.ID == 0 || json.Unmarshal(entry, &line) != nil || line.Day == "" {
		return nil, false
	}
	return line, tripLineWithout(&line, photo.ID)
}

// tripLineWithout takes the photo with id off line: out of its segments
// (dropping one left with fewer than two points), its hand-made order, its
// trip stops and its areas (dropping one left empty). A spot or stop that came
// after the photo comes after the photo before it instead. It reports whether
// anything changed.
func tripLineWithout(line *TripLine, id int) bool {
	before := photoBefore(line.Segments, id)
	changed := false
	for i := range line.Segments {
		changed = segmentWithout(&line.Segments[i], id) || changed
	}
	n := len(line.Segments)
	line.Segments = slices.DeleteFunc(line.Segments, func(s TripSegment) bool { return pointCount(s) < 2 })
	var orderChanged bool
	line.Order, orderChanged = plugin.WithoutID(line.Order, id)
	changed = changed || orderChanged || len(line.Segments) != n
	for i := range line.Visits {
		changed = visitWithout(&line.Visits[i], id, before) || changed
	}
	return fencesWithout(line, id) || changed
}

// photoBefore is the photo right before id on the day's segments, or nil when
// it's the first or isn't on them.
func photoBefore(segments []TripSegment, id int) *int {
	var prev *int
	for _, seg := range segments {
		for _, p := range seg.Photos {
			if p == id {
				return prev
			}
			prev = &p
		}
	}
	return nil
}

// segmentWithout takes id out of seg's photos, moving a spot that came after
// it to after the segment's photo before it, and reports whether it was there.
func segmentWithout(seg *TripSegment, id int) bool {
	i := slices.Index(seg.Photos, id)
	if i == -1 {
		return false
	}
	var before *int
	if i > 0 {
		before = &seg.Photos[i-1]
	}
	for j := range seg.Via {
		if after := seg.Via[j].After; after != nil && *after == id {
			seg.Via[j].After = copyID(before)
		}
	}
	seg.Photos, _ = plugin.WithoutID(seg.Photos, id)
	return true
}

// visitWithout takes id out of visit's casual photos and, when the stop came
// after it, puts it after before instead, or first in the day when the photo
// was the first. It reports whether anything changed.
func visitWithout(visit *TripVisit, id int, before *int) bool {
	var changed bool
	visit.Photos, changed = plugin.WithoutID(visit.Photos, id)
	if visit.After == nil || *visit.After != id {
		return changed
	}
	visit.After = copyID(before)
	visit.First = visit.First || before == nil
	return true
}

// fencesWithout takes id out of line's areas, dropping one left with no
// photos, and reports whether anything changed.
func fencesWithout(line *TripLine, id int) bool {
	changed := false
	for i := range line.Fences {
		var c bool
		line.Fences[i].Photos, c = plugin.WithoutID(line.Fences[i].Photos, id)
		changed = changed || c
	}
	n := len(line.Fences)
	line.Fences = slices.DeleteFunc(line.Fences, func(f TripFence) bool { return len(f.Photos) == 0 })
	return changed || len(line.Fences) != n
}

// copyID is a copy of id, so it doesn't change with the slice it points into.
func copyID(id *int) *int {
	if id == nil {
		return nil
	}
	v := *id
	return &v
}
