package plugin

import (
	"context"
	"encoding/json"
)

// Places changes the host's place files and the photos' places for a plugin,
// as the Places plugin's Bulk Places and Location Names pages do. The place
// files themselves are read with Data.List("places").
type Places interface {
	// GivePhotos makes new places and gives photos their places, all as one
	// change waiting for Commit, or none of it. save is JSON as the Bulk
	// Places page sends it: {"newPlaces": [a place file each], "photos":
	// [{"path", "places": [{"relation", "id"}], "customCity", "customState",
	// "customCountry"}]}, each new place checked as one saved on the Places
	// page is. A *Failure says why nothing was saved, such as a name that's
	// taken or a photo that can't be read. The result is what the host's
	// saves answer, with how many places were made as "newPlaces" and how
	// many photo files changed as "photos", for WriteResult.
	GivePhotos(ctx context.Context, save json.RawMessage) (any, error)
	// LocationNames lists the countries, states and cities in the photo and
	// place files that are another name of one, by the localizations' other
	// names, with the name that wins over each. With apply it writes them
	// as the names that win, as changes waiting for Commit, the same rule a
	// new upload's location goes through. The result is the list, or what
	// the host's saves answer with how many "files" and "fields" changed,
	// for WriteResult.
	LocationNames(ctx context.Context, apply bool) (any, error)
}
