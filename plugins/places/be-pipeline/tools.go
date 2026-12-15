package places

import (
	"context"
	"encoding/json"
	"net/http"
	"slices"
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// placesFolder is the data folder of the host's place files, and what a
// pick of photos without places picks by.
const placesFolder = "places"

// toolTimeout is how long one of the plugin's steps may take: each reads
// every photo file.
const toolTimeout = time.Minute

// maxBody is the largest body a step reads, such as the places for 50
// photos.
const maxBody = 256 << 10

// server answers the plugin's routes.
type server struct {
	groups plugin.PhotoGroups
	places plugin.Places
}

// addRoutes adds Bulk Places' and Location Names' routes to r. The plugin
// picks and finds the photos itself, from the host's photo files; the saves
// are the host's (plugin.Places), which keeps the place files. Bulk Places
// is an LLM feature (HandleLLM), refused while the LLM features are off in
// Settings.
func addRoutes(r *plugin.Router, s plugin.Services) {
	sv := &server{groups: s.PhotoGroups, places: s.Places}
	r.HandleLLM("POST /places/bulk-places/pick", sv.handlePick)
	r.HandleLLM("POST /places/bulk-places", sv.handleGivePlaces)
	r.HandleLLM("POST /places/photos-by-name", sv.handlePhotosByName)
	r.HandleFunc("POST /places/location-names/preview", sv.handleLocationNames(false, "Couldn't read the photo and place files."))
	r.HandleFunc("POST /places/location-names", sv.handleLocationNames(true, "Couldn't apply the location names."))
}

// Pick is the photos Bulk Places picked to find places for together.
type Pick struct {
	// Branch is where the next Commit commits, and PullRequest the open
	// photo data pull request, or nil.
	Branch      string              `json:"branch"`
	PullRequest *plugin.PullRequest `json:"pullRequest"`
	// PhotoFiles is how many photo files there are.
	PhotoFiles int `json:"photoFiles"`
	// Unplaced is how many photo files have no places, not counting the
	// ones an LLM found no place for.
	Unplaced int `json:"unplaced"`
	// NoPlaceFound is how many photo files without places were left out
	// because an LLM found no place for them.
	NoPlaceFound int                  `json:"noPlaceFound"`
	Photos       []plugin.PickedPhoto `json:"photos"`
}

// pickBody is the body of a Bulk Places pick.
type pickBody struct {
	// Skip is the paths of the photos already shown, to leave out.
	Skip []string `json:"skip"`
	// Count is how many photos to pick, 1 to 50; 0 picks 5.
	Count int `json:"count"`
	// NoPlaceFound is the paths of the photos an LLM found no place for, as
	// this browser remembers them, which are never picked or counted.
	NoPlaceFound []string `json:"noPlaceFound"`
}

// handlePick picks up to the asked number of related photos without places,
// leaving out the photos already shown: the first by path, then the ones
// that share its city or country, genres and date. Photos an LLM found no
// place for are neither picked nor counted as without places. It only reads.
func (s *server) handlePick(w http.ResponseWriter, r *http.Request) {
	plugin.Step(w, r, maxBody, toolTimeout, "Couldn't pick the photos.", s.pick)
}

// pick is handlePick's pick, a Pick.
func (s *server) pick(ctx context.Context, req pickBody) (any, error) {
	scan, err := s.groups.Scan(ctx)
	if err != nil {
		return nil, err
	}
	placeless, remembered := 0, 0
	for _, f := range scan.Files {
		if f.Error != "" || hasPlace(f) {
			continue
		}
		placeless++
		if slices.Contains(req.NoPlaceFound, f.Path) {
			remembered++
		}
	}
	picked, err := s.groups.Pick(ctx, placesFolder, plugin.PickOptions{Skip: slices.Concat(req.Skip, req.NoPlaceFound), Count: req.Count})
	if err != nil {
		return nil, err
	}
	if len(picked.Photos) == 0 {
		return nil, plugin.Failf(http.StatusNotFound, "There are no more photos without places to pick from. Start over to pick from every one again.")
	}
	return Pick{
		Branch: scan.Branch, PullRequest: scan.PullRequest, PhotoFiles: len(scan.Files),
		Unplaced: placeless - remembered, NoPlaceFound: remembered, Photos: picked.Photos,
	}, nil
}

// placeRow is one row of a photo's "places".
type placeRow struct {
	// ID is the place's ID; "" for a row with no place picked yet.
	ID string `json:"id"`
}

// hasPlace reports whether the photo file f has a place: a row of its
// "places" that names one, since an empty row isn't a place.
func hasPlace(f plugin.PhotoFile) bool {
	var photo struct {
		Places []placeRow `json:"places"`
	}
	_ = json.Unmarshal(f.Data, &photo)
	return slices.ContainsFunc(photo.Places, func(p placeRow) bool { return p.ID != "" })
}

// handleGivePlaces makes the reviewed new places and gives each photo its
// places, as changes waiting for Commit. The host does the save, checking
// each new place as it checks one saved on the Places page.
func (s *server) handleGivePlaces(w http.ResponseWriter, r *http.Request) {
	plugin.Step(w, r, maxBody, toolTimeout, "Couldn't save the places.", s.places.GivePhotos)
}

// PhotosByName is the photo files an LLM's answer names, found among every
// photo, and the names that aren't any photo's.
type PhotosByName struct {
	Photos []plugin.PickedPhoto `json:"photos"`
	// Unknown is the names that aren't any photo file's, as they were given.
	Unknown []string `json:"unknown"`
}

// namesBody is the body of a photos-by-name lookup: the photo names an LLM's
// answer gives.
type namesBody struct {
	Names []string `json:"names"`
}

// handlePhotosByName looks up each name, a photo file's name without ".json"
// as the prompts call photos by, among every photo file, so Bulk Places can
// apply an answer to photos it didn't pick. It only reads.
func (s *server) handlePhotosByName(w http.ResponseWriter, r *http.Request) {
	plugin.Step(w, r, maxBody, toolTimeout, "Couldn't find the photos.", func(ctx context.Context, req namesBody) (any, error) {
		scan, err := s.groups.Scan(ctx)
		if err != nil {
			return nil, err
		}
		files, unknown := plugin.AnsweredFiles(scan, nil, req.Names)
		out := PhotosByName{Photos: []plugin.PickedPhoto{}, Unknown: unknown}
		for _, f := range files {
			out.Photos = append(out.Photos, plugin.PickedPhotoOf(f))
		}
		return out, nil
	})
}

// handleLocationNames lists the countries, states and cities in each photo
// and place file that are another name of one, or with apply writes each as
// the name that wins over it, as changes waiting for Commit. The host does
// both, since a new upload's location goes through the same names.
func (s *server) handleLocationNames(apply bool, failure string) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		plugin.Step(w, r, 0, toolTimeout, failure, func(ctx context.Context, _ struct{}) (any, error) {
			return s.places.LocationNames(ctx, apply)
		})
	}
}
