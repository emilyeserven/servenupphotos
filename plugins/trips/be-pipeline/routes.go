package trips

import (
	"context"
	"encoding/json"
	"net/http"
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// saveTimeout is how long a save or a look-up of the photo data may wait on
// GitHub, as the host's saves do.
const saveTimeout = 30 * time.Second

// maxTripLineBytes is the largest trip line, Trip or story body: a line's
// paths along streets can run to thousands of points.
const maxTripLineBytes = 4 << 20

// writeJSON and writeError answer the way the host's handlers do.
var (
	writeJSON  = plugin.WriteJSON
	writeError = plugin.WriteError
)

// server answers the plugin's routes.
type server struct {
	data plugin.Data
	// route finds the path along streets of a trip line's walks and drives,
	// from the OpenStreetMap routing servers (see routing.New).
	route RouteFunc
	// transit looks up the bus, subway and train lines a hop can ride, and
	// their tracks, on the rail and bus maps (see transit.New).
	transit transitFinder
}

// addRoutes adds the plugin's routes to r.
func (s *server) addRoutes(r *plugin.Router) {
	r.HandleFunc("POST /trips/combine", s.handleCombineTrips)
	r.HandleFunc("PUT /trips/{id}", s.handleSaveTrip)
	r.HandleFunc("DELETE /trips/{id}", s.handleDeleteTrip)
	r.HandleFunc("GET /trips/lines/{day}/auto", s.handleAutoTripLine)
	r.HandleFunc("PUT /trips/lines/{day}", s.handleSaveTripLine)
	r.HandleFunc("POST /trips/lines/{day}/route", s.handleRouteTripLine)
	r.HandleFunc("DELETE /trips/lines/{day}", s.handleDeleteTripLine)
	r.HandleFunc("PUT /trips/stories/{id}", s.handleSaveTripStory)
	r.HandleFunc("DELETE /trips/stories/{id}", s.handleDeleteTripStory)
	r.HandleFunc("GET /trips/transit/lines", handleTransitLines(s.transit))
	r.HandleFunc("GET /trips/transit/lines/{id}/track", handleTransitTrack(s.transit))
	r.HandleFunc("GET /trips/transit/lines/{id}/stops", handleTransitStops(s.transit))
	r.HandleFunc("GET /trips/transit/downloads", handleTransitDownloads(s.transit))
}

// answer runs do with a timeout and answers what it returns, or its failure
// as failed.
func answer(w http.ResponseWriter, r *http.Request, failed string, do func(ctx context.Context) (any, error)) {
	ctx, cancel := context.WithTimeout(r.Context(), saveTimeout)
	defer cancel()
	result, err := do(ctx)
	plugin.WriteResult(w, result, err, failed)
}

// withBody reads the request's body as a T and answers do with it.
func withBody[T any](w http.ResponseWriter, r *http.Request, failed string, do func(ctx context.Context, body T) (any, error)) {
	var body T
	if !plugin.ReadJSON(w, r, &body, maxTripLineBytes) {
		return
	}
	answer(w, r, failed, func(ctx context.Context) (any, error) { return do(ctx, body) })
}

// handleSaveTripLine saves the body as the path's day's trip line, new or
// replacing the one there, as a change waiting for Commit.
func (s *server) handleSaveTripLine(w http.ResponseWriter, r *http.Request) {
	withBody(w, r, "Couldn't save the trip line.", func(ctx context.Context, line TripLine) (any, error) {
		line.ID = r.PathValue("day")
		return s.SaveTripLine(ctx, line)
	})
}

// handleDeleteTripLine removes the path's day's trip line as a change
// waiting for Commit.
func (s *server) handleDeleteTripLine(w http.ResponseWriter, r *http.Request) {
	answer(w, r, "Couldn't remove the trip line.", func(ctx context.Context) (any, error) {
		return s.data.Delete(ctx, LinesFolder, r.PathValue("day"))
	})
}

// handleAutoTripLine answers the path's day's automatic trip line, as the
// next Commit would draw it, for the pipeline to preview.
func (s *server) handleAutoTripLine(w http.ResponseWriter, r *http.Request) {
	answer(w, r, "Couldn't work out the automatic trip line.", func(ctx context.Context) (any, error) {
		return s.AutoTripLine(ctx, r.PathValue("day"))
	})
}

// handleRouteTripLine answers the body, the path's day's trip line, with its
// walks, bus rides and drives snapped to streets, without saving it.
func (s *server) handleRouteTripLine(w http.ResponseWriter, r *http.Request) {
	withBody(w, r, "Couldn't snap the trip line to streets.", func(ctx context.Context, line TripLine) (any, error) {
		line.ID = r.PathValue("day")
		return s.RouteTripLine(ctx, line)
	})
}

// handleSaveTrip saves the body as the path's Trip, new or replacing the one
// there, as a change waiting for Commit. A Trip that shares a day with
// another is refused with a 409 (TripsKind's Clash).
func (s *server) handleSaveTrip(w http.ResponseWriter, r *http.Request) {
	withBody(w, r, "Couldn't save the Trip.", func(ctx context.Context, trip Trip) (any, error) {
		trip.ID = r.PathValue("id")
		trip, perr := validTrip(trip)
		if perr != nil {
			return nil, perr
		}
		return s.data.Save(ctx, TripsFolder, trip.ID, trip)
	})
}

// handleDeleteTrip removes the path's Trip as a change waiting for Commit.
func (s *server) handleDeleteTrip(w http.ResponseWriter, r *http.Request) {
	answer(w, r, "Couldn't remove the Trip.", func(ctx context.Context) (any, error) {
		return s.data.Delete(ctx, TripsFolder, r.PathValue("id"))
	})
}

// combineBody is what combining Trips sends: the combined Trip, and the IDs
// of the Trips it replaces.
type combineBody struct {
	Trip Trip     `json:"trip"`
	IDs  []string `json:"ids"`
}

// handleCombineTrips saves the body's Trip in place of the Trips it names,
// as one change waiting for Commit.
func (s *server) handleCombineTrips(w http.ResponseWriter, r *http.Request) {
	withBody(w, r, "Couldn't combine the Trips.", func(ctx context.Context, body combineBody) (any, error) {
		return s.CombineTrips(ctx, body.Trip, body.IDs)
	})
}

// handleSaveTripStory saves the body as the path's day's story for the
// portfolio's Trip page, new or replacing the one there, as a change
// waiting for Commit.
func (s *server) handleSaveTripStory(w http.ResponseWriter, r *http.Request) {
	withBody(w, r, "Couldn't save the story.", func(ctx context.Context, story TripStory) (any, error) {
		story.ID = r.PathValue("id")
		return s.SaveTripStory(ctx, story)
	})
}

// handleDeleteTripStory removes the path's day's story as a change waiting
// for Commit.
func (s *server) handleDeleteTripStory(w http.ResponseWriter, r *http.Request) {
	answer(w, r, "Couldn't remove the story.", func(ctx context.Context) (any, error) {
		return s.DeleteTripStory(ctx, r.PathValue("id"))
	})
}

// withPath is result, a save's answer, with path added as its "path", for
// the page to find the file it saved.
func withPath(result any, path string) (any, error) {
	b, err := json.Marshal(result)
	if err != nil {
		return nil, err
	}
	var fields map[string]any
	if err := json.Unmarshal(b, &fields); err != nil {
		return nil, err
	}
	fields["path"] = path
	return fields, nil
}
