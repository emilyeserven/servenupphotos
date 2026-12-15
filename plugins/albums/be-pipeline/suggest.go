package albums

import (
	"context"
	"net/http"
	"slices"
	"strings"
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// albumsFolder is the data folder of the host's album files.
const albumsFolder = "albums"

// maxPhotos is the most photos Album Suggestions reads an answer for at a
// time.
const maxPhotos = 50

// toolTimeout is how long one of Album Suggestions' steps may take: each
// reads every photo file.
const toolTimeout = time.Minute

// maxBody is the largest body a step reads, such as a pasted LLM answer for
// 50 photos.
const maxBody = 256 << 10

// failf is a failure the page shows (plugin.Failf).
var failf = plugin.Failf

// server answers the plugin's routes.
type server struct {
	data   plugin.Data
	groups plugin.PhotoGroups
	albums plugin.Albums
}

// addRoutes adds Album Suggestions' pick, preview and save to r, answered
// with the host's data, photo files and album files. Album Suggestions is an
// LLM feature (HandleLLM), refused while the LLM features are off in
// Settings.
func addRoutes(r *plugin.Router, s plugin.Services) {
	sv := &server{data: s.Data, groups: s.PhotoGroups, albums: s.Albums}
	r.HandleLLM("POST /albums/suggestions/pick", sv.handlePick)
	r.HandleLLM("POST /albums/suggestions/preview", sv.handlePreview)
	r.HandleLLM("POST /albums/suggestions", sv.handleApply)
}

// handleApply makes the reviewed new albums and puts each photo in its
// albums, as changes waiting for Commit. The host does the save, the same
// one its POST /data/album-suggestions does for Shared Likes and Import
// Book.
func (s *server) handleApply(w http.ResponseWriter, r *http.Request) {
	plugin.Step(w, r, maxBody, toolTimeout, "Couldn't save the albums.", func(ctx context.Context, save plugin.AlbumsSave) (any, error) {
		return s.albums.AddPhotos(ctx, save)
	})
}

// Pick is the photos Album Suggestions picked to put in albums together.
type Pick struct {
	// Branch is where the next Commit commits, and PullRequest the open
	// photo data pull request, or nil.
	Branch      string              `json:"branch"`
	PullRequest *plugin.PullRequest `json:"pullRequest"`
	// PhotoFiles is how many photo files there are.
	PhotoFiles int `json:"photoFiles"`
	// WithoutAlbum is how many photo files aren't in an album.
	WithoutAlbum int                  `json:"withoutAlbum"`
	Photos       []plugin.PickedPhoto `json:"photos"`
}

// pickBody is the body of an Album Suggestions pick.
type pickBody struct {
	// Skip is the paths of the photos already shown, to leave out.
	Skip []string `json:"skip"`
	// Count is how many photos to pick, 1 to 50; 0 picks 5.
	Count int `json:"count"`
}

// handlePick picks up to the asked number of related photos without an
// album, leaving out the photos already shown: the first by path, then the
// ones most like it, sharing its tags above all, then its places, city or
// country, genres and date. It only reads.
func (s *server) handlePick(w http.ResponseWriter, r *http.Request) {
	plugin.Step(w, r, maxBody, toolTimeout, "Couldn't pick the photos.", func(ctx context.Context, req pickBody) (any, error) {
		pick, err := s.groups.Pick(ctx, albumsFolder, plugin.PickOptions{Skip: req.Skip, Count: req.Count})
		if err != nil {
			return nil, err
		}
		if len(pick.Photos) == 0 {
			return nil, failf(http.StatusNotFound, "There are no more photos without an album to pick from. Start over to pick from every one again.")
		}
		return Pick{Branch: pick.Branch, PullRequest: pick.PullRequest, PhotoFiles: pick.PhotoFiles, WithoutAlbum: pick.Without, Photos: pick.Photos}, nil
	})
}

// previewBody is the body of an Album Suggestions preview: the picked photos
// and the LLM's answer pasted for them.
type previewBody struct {
	Paths  []string `json:"paths"`
	Answer string   `json:"answer"`
}

// handlePreview reads the LLM's pasted answer for the picked photos and says
// which album each would go in, without saving anything.
func (s *server) handlePreview(w http.ResponseWriter, r *http.Request) {
	plugin.Step(w, r, maxBody, toolTimeout, "Couldn't read the answer.", func(ctx context.Context, req previewBody) (any, error) {
		return s.preview(ctx, req.Paths, req.Answer)
	})
}

// answerAlbum is one album in an Album Suggestions answer.
type answerAlbum struct {
	// Album is an existing album's ID or name, or a new album's name.
	Album       string `json:"album"`
	Description string `json:"description"`
	// Parent is the existing album a new one goes inside, or "".
	Parent string `json:"parent"`
	// Photos are the photos' names, as the prompt lists them.
	Photos []string `json:"photos"`
}

// answer is the JSON the Album Suggestions prompt asks the LLM for.
type answer struct {
	Albums []answerAlbum `json:"albums"`
}

// names is the photo names the answer lists in its albums, as it wrote them.
func (a answer) names() []string {
	var out []string
	for _, album := range a.Albums {
		out = append(out, album.Photos...)
	}
	return out
}

// Suggestion is one album the answer puts picked photos in.
type Suggestion struct {
	// ID is the album's ID, existing or new; "" when it can't be an album.
	ID   string `json:"id"`
	Name string `json:"name"`
	// Description is the answer's description of a new album.
	Description string `json:"description"`
	// Parent is the ID of the existing album a new one goes inside, or "".
	Parent string `json:"parent"`
	// New is true for an album that isn't one yet.
	New bool `json:"new"`
	// Photos are the paths of the picked photos to put in it, in the
	// answer's order.
	Photos []string `json:"photos"`
	// Reason says why it can't be an album; "" when it can.
	Reason string `json:"reason"`
}

// Preview is what pasting the LLM's answer would do: the albums, existing
// and new, and the picked photos each one gets.
type Preview struct {
	Albums []Suggestion `json:"albums"`
	// Unknown is the photos in the answer that aren't any photo file's, which
	// are skipped.
	Unknown []string `json:"unknown"`
	// Others is the photos in the answer that weren't picked, found among
	// every photo, which the review shows after the picked ones.
	Others []plugin.PickedPhoto `json:"others"`
}

// preview reads text, the LLM's JSON for the photos at paths (as the pick
// picked them), and says which album each would go in, which albums are new
// and which names can't be albums. It only reads.
func (s *server) preview(ctx context.Context, paths []string, text string) (Preview, error) {
	var parsed answer
	if err := plugin.ParseLLMAnswer(text, &parsed); err != nil {
		return Preview{}, failf(http.StatusBadRequest, "%s", err.Error())
	}
	if len(parsed.Albums) == 0 {
		return Preview{}, failf(http.StatusBadRequest, "The answer has no albums in it. Ask the LLM to answer with albums for the photos.")
	}
	if len(paths) > maxPhotos {
		return Preview{}, failf(http.StatusBadRequest, "Pick 1 to %d photos.", maxPhotos)
	}
	scan, err := s.groups.Scan(ctx)
	if err != nil {
		return Preview{}, err
	}
	picked, err := plugin.PickedFiles(scan, paths)
	if err != nil {
		return Preview{}, err
	}
	names, err := s.albumNames(ctx)
	if err != nil {
		return Preview{}, err
	}
	files, unknown := plugin.AnsweredFiles(scan, picked, parsed.names())
	out := Preview{Albums: []Suggestion{}, Unknown: unknown, Others: []plugin.PickedPhoto{}}
	for _, f := range files[len(picked):] {
		out.Others = append(out.Others, plugin.PickedPhotoOf(f))
	}
	for _, a := range parsed.Albums {
		sg := suggestion(names, a)
		for _, name := range a.Photos {
			sg.Photos = addNamed(sg.Photos, files, strings.TrimSpace(name))
		}
		out.Albums = merge(out.Albums, sg)
	}
	return out, nil
}

// albumNames sorts a name into an existing album, a new one or one that
// can't be an album, from the album files and every taken name as the next
// Commit will have them.
func (s *server) albumNames(ctx context.Context) (*plugin.GroupNames, error) {
	files, err := s.data.List(ctx, albumsFolder)
	if err != nil {
		return nil, err
	}
	taken, err := s.data.TakenNames(ctx)
	if err != nil {
		return nil, err
	}
	own := map[string]string{}
	for _, a := range plugin.ParseEntries(files, func(a struct{ ID, Name string }) bool { return a.ID != "" }) {
		own[a.ID] = a.Name
	}
	return plugin.NewGroupNames(own, taken), nil
}

// suggestion is the album a names: an existing one, a new one with its
// description and parent, or one that can't be an album, saying why.
func suggestion(names *plugin.GroupNames, a answerAlbum) Suggestion {
	id, fresh, reason := names.Sort(a.Album)
	sg := Suggestion{ID: id, Name: plugin.CleanGroupName(a.Album), New: fresh, Photos: []string{}, Reason: reason}
	if !fresh {
		return sg
	}
	sg.Description = strings.TrimSpace(a.Description)
	if parent, parentFresh, why := names.Sort(a.Parent); !parentFresh && why == "" {
		sg.Parent = parent
	}
	return sg
}

// addNamed adds the path of the file in files named name to paths, once.
func addNamed(paths []string, files []plugin.PhotoFile, name string) []string {
	i := slices.IndexFunc(files, func(f plugin.PhotoFile) bool { return plugin.SameName(name, f.Name) })
	if i < 0 || slices.Contains(paths, files[i].Path) {
		return paths
	}
	return append(paths, files[i].Path)
}

// merge adds sg to list, or its photos to the suggestion for the same album
// already in it.
func merge(list []Suggestion, sg Suggestion) []Suggestion {
	i := slices.IndexFunc(list, func(o Suggestion) bool { return sg.ID != "" && o.ID == sg.ID })
	if i < 0 {
		return append(list, sg)
	}
	for _, p := range sg.Photos {
		if !slices.Contains(list[i].Photos, p) {
			list[i].Photos = append(list[i].Photos, p)
		}
	}
	return list
}
