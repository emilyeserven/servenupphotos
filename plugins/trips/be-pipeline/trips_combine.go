package trips

import (
	"context"
	"net/http"
	"slices"
)

// CombineTrips saves trip, which combines the Trips named in ids, and removes
// those Trips, in one save to the pending changes, so their days are never
// covered twice or not at all in between. trip can reuse one of their IDs.
// It answers what the save changed, with the combined Trip's file as "path".
// It fails when fewer than two Trips are named, one is missing, or trip
// isn't valid or overlaps a Trip it doesn't combine.
func (s *server) CombineTrips(ctx context.Context, trip Trip, ids []string) (any, error) {
	trip, perr := validTrip(trip)
	if perr != nil {
		return nil, perr
	}
	w, err := readSnapshot(ctx, s.data)
	if err != nil {
		return nil, err
	}
	all := w.allTrips()
	if perr := combinedTrips(all, ids); perr != nil {
		return nil, perr
	}
	if perr := overlappingTrip(trip, tripsOutside(all, ids)); perr != nil {
		return nil, perr
	}
	entries := map[string]any{}
	for _, id := range ids {
		entries[id] = nil
	}
	entries[trip.ID] = trip
	result, err := s.data.SaveAll(ctx, TripsFolder, entries)
	if err != nil {
		return nil, err
	}
	return withPath(result, TripsFolder+"/"+trip.ID+".json")
}

// combinedTrips fails unless ids names at least two Trips, each one of
// trips.
func combinedTrips(trips []Trip, ids []string) *PublishError {
	if len(ids) < 2 {
		return publishErr(http.StatusBadRequest, "Pick at least two Trips to combine.")
	}
	for _, id := range ids {
		if !slices.ContainsFunc(trips, func(t Trip) bool { return t.ID == id }) {
			return publishErr(http.StatusNotFound, "There's no Trip with the ID %q.", id)
		}
	}
	return nil
}

// tripsOutside is the trips whose IDs aren't in ids.
func tripsOutside(trips []Trip, ids []string) []Trip {
	return slices.DeleteFunc(slices.Clone(trips), func(t Trip) bool { return slices.Contains(ids, t.ID) })
}
