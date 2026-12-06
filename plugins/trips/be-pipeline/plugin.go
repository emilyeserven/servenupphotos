// Package trips registers the Trips plugin: the pipeline's Trip Lines page,
// which marks each day's route, the Trips that name runs of days with the
// legs between them, and each day's story for the portfolio's Trip pages
// (plugins/trips/docs/README.md, plugins/trips/docs/trip-lines.md, plugins/trips/docs/trip-pages.md). The Trips are
// trips/<id>.json, combined into TRIPS.json, and the days' lines and stories
// trips-lines/<day>.json and trips-lines/story-<day>.json, combined into
// TRIPSLINES.json. Every Commit bakes them into trips-lines/TRIPLINES.geo.json
// for the portfolio's map and trips-lines/TRIPPAGES.json for its Trip pages.
// Its transit and routing packages look up the lines a hop can ride and the
// streets a walk takes. The files stay as they are while the plugin is off.
package trips

import (
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
	"github.com/emilyeserven/servenupphotos/plugins/trips/be-pipeline/routing"
	"github.com/emilyeserven/servenupphotos/plugins/trips/be-pipeline/transit"
)

// ID is the plugin's folder name under plugins/, the start of its pages'
// paths and its routes (/trips), and the folder of its Trips.
const ID = "trips"

// The plugin's folders in the data folder, and the host's folder of places it
// reads the exact locations from.
const (
	// TripsFolder holds the Trips, one file each.
	TripsFolder = "trips"
	// LinesFolder holds the days' trip lines and stories, one file each.
	LinesFolder = "trips-lines"
	// placesFolder holds the places, some marked as an exact location.
	placesFolder = "places"
)

// TripsKind is the Trips: names for runs of days, such as "Japan", which the
// portfolio's Timeline shows beside those days, with the legs travelled
// between them. Two Trips can't share a day.
var TripsKind = plugin.DataKind{
	Key: "trips", Name: "Trip", Folder: TripsFolder, AllFile: "TRIPS.json",
	Clash: tripClash,
}

// LinesKind is the days' routes, drawn on the portfolio's map, one file per
// day named by the day, and the days' stories for the Trip pages. Deleting a
// photo takes it off every line.
var LinesKind = plugin.DataKind{
	Key: "triplines", Name: "trip line", Folder: LinesFolder, AllFile: "TRIPSLINES.json",
	Baked:        []string{TripLinesMapFile, TripPagesFile},
	WithoutPhoto: lineWithoutPhoto,
}

func init() {
	plugin.Register(plugin.Plugin{
		ID:          ID,
		Name:        "Trips",
		Description: "Marks each day's route on the map, names trips on the Timeline with the legs between their days, and writes their Trip pages.",
		Icon:        "route",
		// It was part of the pipeline before plugins, so it stays on until
		// it's switched off.
		OnByDefault: true,
		// Its lines are drawn on the Maps plugin's Map.
		Requires:  []string{"maps"},
		DataKinds:   []plugin.DataKind{TripsKind, LinesKind},
		Timeouts: map[string]time.Duration{
			"/trips/transit/": transitTimeout,
			// Answers from memory while a rail or bus map downloads.
			"/trips/transit/downloads": 0,
		},
		Routes: func(r *plugin.Router, s plugin.Services) {
			(&server{data: s.Data, route: routing.New().Path, transit: transit.New()}).addRoutes(r)
		},
		Commit: bakeCommit,
	})
}
