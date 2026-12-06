// Package geo is what the host and plugins share about places on the map: a
// GPS position as a photo file writes it (ParseGPS), and the outline of an
// area, such as a park, a neighbourhood or a city, as the trip lines' and
// places' areas save it (Shape). The area search that finds outlines on
// OpenStreetMap is in the BFF (apps/bff-pipeline, docs/bff-routes.md); this is
// what a save checks.
package geo

import "fmt"

// MaxPoints is the most points a saved outline may have, the same limit the
// area search keeps its answers to.
const MaxPoints = 5000

// Shape is a GeoJSON MultiPolygon's coordinates: polygons, each an outer ring
// then any holes, each ring [longitude, latitude] points ending where it
// starts.
type Shape [][][][2]float64

// Points is how many points shape has.
func Points(shape Shape) int {
	n := 0
	for _, polygon := range shape {
		for _, ring := range polygon {
			n += len(ring)
		}
	}
	return n
}

// CheckShape is why shape can't be saved, or "" when it can: it needs an
// outline on the globe of up to MaxPoints points, each ring closed. what
// names it in the message, such as "Area 2".
func CheckShape(shape Shape, what string) string {
	if len(shape) == 0 || Points(shape) > MaxPoints {
		return fmt.Sprintf("%s needs an outline of up to %d points.", what, MaxPoints)
	}
	for _, polygon := range shape {
		for _, ring := range polygon {
			if !validRing(ring) {
				return what + ": its outline has a ring that isn't closed or is off the globe."
			}
		}
	}
	return ""
}

// validRing reports whether ring has 4 or more points on the globe and ends
// where it starts.
func validRing(ring [][2]float64) bool {
	if len(ring) < 4 || ring[0] != ring[len(ring)-1] {
		return false
	}
	for _, p := range ring {
		if p[0] < -180 || p[0] > 180 || p[1] < -90 || p[1] > 90 {
			return false
		}
	}
	return true
}
