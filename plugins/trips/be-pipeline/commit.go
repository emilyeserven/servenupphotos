package trips

import (
	"encoding/json"
	"reflect"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// bakeCommit is the plugin's part of every Commit (plugin.Plugin's Commit):
// it draws each automatic trip line again through its photos' spots as the
// Commit will have them, writing the ones that changed, so the file and
// TRIPSLINES.json keep the line the map shows, then bakes TripLinesMapFile
// from the lines and the Trips' legs, drawing only the photos on the
// portfolio, and TripPagesFile from the days' stories.
func bakeCommit(view plugin.CommitView) (plugin.CommitResult, error) {
	w := commitSnapshot(view)
	saves := refreshedAutoLines(w)
	if len(saves) > 0 {
		w = w.withLines(saves)
	}
	spots := w.tripSpots(true)
	lines := w.tripLineFiles()
	m := bakeTripLines(lines, spots)
	m.Features = append(m.Features, bakeTrips(w.allTrips(), spots)...)
	pages := bakeTripPages(storiesIn(w.entries(LinesFolder)), w.allTrips(), pageStops(lines, w.casualPhotos()))
	counts := featureCounts(m)
	counts["tripPages"] = len(pages)
	return plugin.CommitResult{
		Save: map[string]map[string]any{LinesFolder: saves},
		Baked: map[string]any{
			LinesFolder + "/" + TripLinesMapFile: m,
			LinesFolder + "/" + TripPagesFile:    pages,
		},
		Counts: counts,
	}, nil
}

// refreshedAutoLines is each automatic trip line in w whose segments, drawn
// through the photos' spots as they are now, differ from the ones saved, by
// day, with the new segments.
func refreshedAutoLines(w *snapshot) map[string]any {
	spots := w.tripSpots(false)
	out := map[string]any{}
	for _, e := range w.entries(LinesFolder) {
		line, ok := autoLineOf(e)
		if !ok {
			continue
		}
		segments := autoLineSegments(spots, line)
		if reflect.DeepEqual(segments, line.Segments) {
			continue
		}
		line.Segments = segments
		out[e.ID] = line
	}
	return out
}

// autoLineOf is the trip line in e, when it can be read and is automatic.
func autoLineOf(e Entry) (TripLine, bool) {
	var line TripLine
	if json.Unmarshal(e.Data, &line) != nil {
		return line, false
	}
	return line, line.Auto && line.Day != ""
}

// withLines is w with the trip line files in lines, by ID, over its own.
func (w *snapshot) withLines(lines map[string]any) *snapshot {
	files := w.files
	view := *w
	view.files = func(folder string) []Entry {
		entries := files(folder)
		if folder != LinesFolder {
			return entries
		}
		out := make([]Entry, len(entries))
		for i, e := range entries {
			out[i] = e
			if line, ok := lines[e.ID]; ok {
				if b, err := json.Marshal(line); err == nil {
					out[i].Data = b
				}
			}
		}
		return out
	}
	return &view
}
