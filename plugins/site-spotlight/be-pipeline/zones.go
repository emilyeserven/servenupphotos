package sitespotlight

import (
	"cmp"
	"context"
	"encoding/json"
	"fmt"
	"maps"
	"net/http"
	"slices"
	"strings"
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// The album file fields the plugin fills: the portfolio's zones that show the
// album's photos, the day each was last given to it, and which photos each
// puts first.
const (
	ZonesKey       = "spotlightZones"
	UpdatedKey     = "spotlightUpdated"
	OrientationKey = "spotlightOrientation"
)

// The ways a zone can order the photos of its album: Screen puts portrait
// photos first on a phone held upright and landscape photos first elsewhere,
// and None keeps the album's order everywhere. A zone that names neither
// matches the screen.
const (
	OrientationScreen = "screen"
	OrientationNone   = "none"
)

// albumsFolder is the data folder of the host's album files.
const albumsFolder = "albums"

// maxBody is the largest body the zone route reads: an album ID and an
// orientation.
const maxBody = 1 << 10

// saveTimeout is how long a save may wait on GitHub, as the host's saves do.
const saveTimeout = 30 * time.Second

// album is the part of an album file the plugin reads.
type album struct {
	// ID is the album's ID, its file's name.
	ID string `json:"id"`
	// Zones are the IDs of the zones that show the album's photos.
	Zones []string `json:"spotlightZones"`
	// Updated is the day, as YYYY-MM-DD, each zone was last given to the
	// album.
	Updated map[string]string `json:"spotlightUpdated"`
	// Orientation says, for each of those zones by ID, which photos it puts
	// first.
	Orientation map[string]string `json:"spotlightOrientation"`
}

// zoneBody is the body of a zone save: the album it shows, or none, and its
// orientation.
type zoneBody struct {
	// Album is the album's ID; empty or null leaves the zone without one.
	Album *string `json:"album"`
	// Orientation is OrientationScreen or OrientationNone, or missing to
	// keep the zone's.
	Orientation string `json:"orientation"`
}

// addRoutes adds the plugin's route to r: picking a zone's album.
func addRoutes(r *plugin.Router, s plugin.Services, now func() time.Time) {
	r.HandleFunc("PUT /site-spotlight/zones/{zone}", handleSetZone(s.Data, s.Albums, now))
}

// handleSetZone makes the body's album the one the path's zone shows, or
// leaves the zone without one when it's empty or null, with the body's
// orientation, as changes waiting for Commit: the zone goes into the album's
// "spotlightZones" and out of every other album's, and the album gets
// today's date for it in its "spotlightUpdated", which the Dashboard shows.
// A missing orientation keeps the zone's, moving it along with the zone.
func handleSetZone(data plugin.Data, albums plugin.Albums, now func() time.Time) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var body zoneBody
		if !plugin.ReadJSON(w, r, &body, maxBody) {
			return
		}
		zone, picked := strings.TrimSpace(r.PathValue("zone")), strings.TrimSpace(*cmp.Or(body.Album, new(string)))
		if message := checkZone(zone, body.Orientation); message != "" {
			plugin.WriteError(w, http.StatusBadRequest, message)
			return
		}
		ctx, cancel := context.WithTimeout(r.Context(), saveTimeout)
		defer cancel()
		const failed = "Couldn't save the zone's album."
		files, err := data.List(ctx, albumsFolder)
		if err != nil {
			plugin.WriteResult(w, nil, err, failed)
			return
		}
		all := plugin.ParseEntries(files, func(a album) bool { return a.ID != "" })
		if picked != "" && !slices.ContainsFunc(all, func(a album) bool { return a.ID == picked }) {
			plugin.WriteError(w, http.StatusNotFound, fmt.Sprintf("There's no album with the ID %q. Refresh to see what there is.", picked))
			return
		}
		orientation := cmp.Or(body.Orientation, zoneOrientation(all, zone))
		var fields []plugin.AlbumField
		for _, a := range all {
			fields = append(fields, zoneFields(a, zone, a.ID == picked, orientation, now())...)
		}
		result, err := albums.SetFields(ctx, fields)
		plugin.WriteResult(w, result, err, failed)
	}
}

// checkZone says what's wrong when zone isn't a zone's ID or orientation
// isn't one of the ways a zone orders its photos, and "" when both are fine.
func checkZone(zone, orientation string) string {
	if !plugin.IsKebab(zone) {
		return fmt.Sprintf("%q isn't a spotlight zone.", zone)
	}
	if !slices.Contains([]string{"", OrientationScreen, OrientationNone}, orientation) {
		return fmt.Sprintf("%q isn't a way to order a zone's photos.", orientation)
	}
	return ""
}

// zoneOrientation is the orientation saved for zone by the album that shows
// it now; empty when none does or it has none saved.
func zoneOrientation(albums []album, zone string) string {
	for _, a := range albums {
		if slices.Contains(a.Zones, zone) {
			return a.Orientation[zone]
		}
	}
	return ""
}

// zoneFields are the fields that put a in zone with orientation, dated now,
// or take it and its orientation out, leaving out the ones that change
// nothing. Changing only the orientation keeps the zone's date.
func zoneFields(a album, zone string, in bool, orientation string, now time.Time) []plugin.AlbumField {
	var fields []plugin.AlbumField
	zones := slices.DeleteFunc(slices.Clone(a.Zones), func(z string) bool { return z == zone })
	if in {
		zones = append(zones, zone)
	}
	if !slices.Equal(zones, a.Zones) {
		fields = append(fields, field(a, ZonesKey, append([]string{}, zones...)))
		if in {
			fields = append(fields, field(a, UpdatedKey, with(a.Updated, zone, now.Format(time.DateOnly))))
		}
	}
	if !in {
		orientation = ""
	}
	if next := with(a.Orientation, zone, orientation); !maps.Equal(next, a.Orientation) {
		fields = append(fields, field(a, OrientationKey, next))
	}
	return fields
}

// with is a copy of values with value under key, or without key when value
// is empty.
func with(values map[string]string, key, value string) map[string]string {
	next := maps.Clone(values)
	if next == nil {
		next = map[string]string{}
	}
	delete(next, key)
	if value != "" {
		next[key] = value
	}
	return next
}

// field is value as the new value of a's field key.
func field(a album, key string, value any) plugin.AlbumField {
	raw, _ := json.Marshal(value)
	return plugin.AlbumField{Album: a.ID, Key: key, Value: raw}
}
