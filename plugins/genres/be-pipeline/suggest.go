package genres

import (
	"cmp"
	"context"
	"maps"
	"net/http"
	"slices"
	"strings"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// maxPhotos is the most photos Genre Suggestions picks or saves at a time.
const maxPhotos = 50

// Pick is the photos Genre Suggestions picked to suggest genres for
// together.
type Pick struct {
	// Branch is where the next Commit commits, and PullRequest the open
	// photo data pull request, or nil.
	Branch      string              `json:"branch"`
	PullRequest *plugin.PullRequest `json:"pullRequest"`
	PhotoFiles  int                 `json:"photoFiles"`
	// WithoutGenres is how many photo files have no genres.
	WithoutGenres int `json:"withoutGenres"`
	// Matching is how many photo files the pick picks from: the ones without
	// genres, or with Reassign the ones with genres (in Genre, when it's set).
	Matching int                  `json:"matching"`
	Photos   []plugin.PickedPhoto `json:"photos"`
}

// PickOptions says which photos Genre Suggestions picks.
type PickOptions struct {
	// Skip is the photos already shown, to leave out.
	Skip []string `json:"skip"`
	// Count is how many photos to pick, 1 to 50; 0 picks 50.
	Count int `json:"count"`
	// Reassign picks photos that already have genres, to suggest their
	// genres again, instead of photos without any.
	Reassign bool `json:"reassign"`
	// Genre, with Reassign, picks only photos in this genre or one of its
	// subgenres, by ID, such as "architecture"; empty for any genre.
	Genre string `json:"genre"`
}

// pick picks up to o.Count photos without genres (1 to 50, 50 when unset),
// or with o.Reassign photos that have genres (in o.Genre or its subgenres
// when it's set), by path, from the photo files as the next Commit will have
// them, leaving out o.Skip's paths. It only reads.
func (s *server) pick(ctx context.Context, o PickOptions) (Pick, error) {
	genres, _, err := readGenres(ctx, s.data)
	if err != nil {
		return Pick{}, err
	}
	match, err := pickMatch(genres, o)
	if err != nil {
		return Pick{}, err
	}
	scan, err := s.groups.Scan(ctx)
	if err != nil {
		return Pick{}, err
	}
	out := Pick{Branch: scan.Branch, PullRequest: scan.PullRequest, PhotoFiles: len(scan.Files), Photos: []plugin.PickedPhoto{}}
	var from []photo
	for _, f := range scan.Files {
		if f.Error != "" {
			continue
		}
		p := readPhoto(f)
		if len(p.genres) == 0 {
			out.WithoutGenres++
		}
		if match(p.genres) {
			out.Matching++
			if !slices.Contains(o.Skip, p.Path) {
				from = append(from, p)
			}
		}
	}
	if len(from) == 0 {
		return Pick{}, failf(http.StatusNotFound, "There are no more photos %s to pick from. Start over to pick from every one again.", pickWhat(o))
	}
	out.Photos = pickFirst(from, pickCount(o.Count))
	return out, nil
}

// pickFirst is the first count of photos by path, one per name.
func pickFirst(photos []photo, count int) []plugin.PickedPhoto {
	slices.SortStableFunc(photos, func(a, b photo) int { return cmp.Compare(a.Path, b.Path) })
	var out []plugin.PickedPhoto
	names := map[string]bool{}
	for _, p := range photos {
		if len(out) < count && !names[p.Name] {
			names[p.Name] = true
			out = append(out, plugin.PickedPhotoOf(p.PhotoFile))
		}
	}
	return out
}

// pickMatch is whether a photo with genres is one o picks from: one without
// genres, or with o.Reassign one with genres, in o.Genre or under it when
// that's set. It fails when o.Genre isn't a genre.
func pickMatch(genres map[string]genre, o PickOptions) (func(have []string) bool, error) {
	if !o.Reassign {
		return func(have []string) bool { return len(have) == 0 }, nil
	}
	if o.Genre == "" {
		return func(have []string) bool { return len(have) > 0 }, nil
	}
	if _, ok := genres[o.Genre]; !ok {
		return nil, failf(http.StatusNotFound, "There's no genre with the ID %q. Refresh to see what there is.", o.Genre)
	}
	within := genreAndUnder(genres, o.Genre)
	return func(have []string) bool {
		return slices.ContainsFunc(have, func(id string) bool { return within[id] })
	}, nil
}

// genreAndUnder is the genre id and every genre under it, however deep.
func genreAndUnder(genres map[string]genre, id string) map[string]bool {
	found := map[string]bool{id: true}
	for grew := true; grew; {
		grew = false
		for _, g := range genres {
			if !found[g.ID] && found[g.Parent] {
				found[g.ID], grew = true, true
			}
		}
	}
	return found
}

// pickWhat names the photos o picks from, as an error says it, such as
// "with genres".
func pickWhat(o PickOptions) string {
	switch {
	case !o.Reassign:
		return "without genres"
	case o.Genre != "":
		return "in that genre"
	}
	return "with genres"
}

// pickCount is count kept between 1 and maxPhotos, or maxPhotos when it
// isn't set.
func pickCount(count int) int {
	if count <= 0 {
		return maxPhotos
	}
	return min(count, maxPhotos)
}

// answerPhoto is one photo in a Genre Suggestions answer and the genres it
// names for it.
type answerPhoto struct {
	// Photo is the photo's name, as the prompt lists it.
	Photo  string   `json:"photo"`
	Genres []string `json:"genres"`
}

// answer is the JSON the Genre Suggestions prompt asks the LLM for.
type answer struct {
	Photos []answerPhoto `json:"photos"`
	// NewGenres describes each genre the answer uses that isn't one yet.
	NewGenres []struct {
		Genre       string `json:"genre"`
		Description string `json:"description"`
		// Parent is the broader genre a new subgenre goes under, by name.
		Parent string `json:"parent"`
	} `json:"newGenres"`
}

// GenreNew is a genre the answer names that isn't one yet.
type GenreNew struct {
	ID string `json:"id"`
	// Name is the name as the answer first writes it, such as "Night".
	Name string `json:"name"`
	// Description is the answer's description of it; empty when it gave none.
	Description string `json:"description"`
	// Parent is the ID of the genre the answer makes it a subgenre of, an
	// existing genre or another new one, or "" for a top-level genre or a
	// parent that isn't either.
	Parent string `json:"parent"`
}

// PhotoPlan is what the answer adds to one photo.
type PhotoPlan struct {
	Path string `json:"path"`
	Name string `json:"name"`
	// Add is the IDs of the genres to add to it, existing and new, in the
	// answer's order.
	Add []string `json:"add"`
	// Already is the IDs of the ones the answer names that it already has.
	Already []string             `json:"already"`
	Skipped []plugin.SkippedName `json:"skipped"`
}

// Preview is what pasting the LLM's answer would do: the genres each photo
// gets and the new genres to make.
type Preview struct {
	Photos    []PhotoPlan `json:"photos"`
	NewGenres []GenreNew  `json:"newGenres"`
	// Unknown is the photos in the answer that aren't any photo file's, which
	// are skipped.
	Unknown []string `json:"unknown"`
	// Others is the photos in the answer that weren't picked, found among
	// every photo, which the review shows after the picked ones.
	Others []plugin.PickedPhoto `json:"others"`
}

// preview reads text, the LLM's JSON for the photos at paths (as pick picked
// them), and says which genres each would get, which are new and which can't
// be genres. With reassign, each photo's Add is every genre the answer gives
// it, the ones it has too, since they replace its genres; otherwise only the
// ones it doesn't have. It only reads.
func (s *server) preview(ctx context.Context, paths []string, text string, reassign bool) (Preview, error) {
	var parsed answer
	if err := plugin.ParseLLMAnswer(text, &parsed); err != nil {
		return Preview{}, failf(http.StatusBadRequest, "%s", err.Error())
	}
	if len(parsed.Photos) == 0 {
		return Preview{}, failf(http.StatusBadRequest, "The answer has no photos in it. Ask the LLM to answer with genres for each photo.")
	}
	scan, err := s.groups.Scan(ctx)
	if err != nil {
		return Preview{}, err
	}
	picked, err := plugin.PickedFiles(scan, paths)
	if err != nil {
		return Preview{}, err
	}
	genres, _, err := readGenres(ctx, s.data)
	if err != nil {
		return Preview{}, err
	}
	taken, err := s.data.TakenNames(ctx)
	if err != nil {
		return Preview{}, err
	}
	files, unknown := plugin.AnsweredFiles(scan, picked, plugin.AnswerNames(parsed.Photos, func(p answerPhoto) string { return p.Photo }))
	p := newPlanner(genres, taken, parsed, reassign)
	out := Preview{Photos: []PhotoPlan{}, NewGenres: []GenreNew{}, Unknown: unknown, Others: []plugin.PickedPhoto{}}
	for _, ph := range readPhotos(files) {
		out.Photos = append(out.Photos, p.plan(ph, parsed))
	}
	for _, f := range files[len(picked):] {
		out.Others = append(out.Others, plugin.PickedPhotoOf(f))
	}
	out.NewGenres = append(out.NewGenres, withParents(p.fresh, parsed, genres)...)
	return out, nil
}

// planner sorts an answer's genres for each photo, keeping the new ones.
type planner struct {
	names        *plugin.GroupNames
	descriptions map[string]string
	fresh        []GenreNew
	// reassign lists every genre the answer gives a photo in its Add, since
	// they replace the photo's genres.
	reassign bool
}

// newPlanner is a planner for parsed among genres and taken, every taken
// name as Data.TakenNames gives them.
func newPlanner(genres map[string]genre, taken map[string]string, parsed answer, reassign bool) *planner {
	own := map[string]string{}
	for id, g := range genres {
		own[id] = g.Name
	}
	descriptions := map[string]string{}
	for _, d := range parsed.NewGenres {
		if id := plugin.GroupID(plugin.CleanGroupName(d.Genre)); id != "" {
			descriptions[id] = strings.TrimSpace(d.Description)
		}
	}
	return &planner{names: plugin.NewGroupNames(own, taken), descriptions: descriptions, reassign: reassign}
}

// plan is the genres the answer gives p.
func (g *planner) plan(p photo, parsed answer) PhotoPlan {
	var names []string
	for _, a := range parsed.Photos {
		if plugin.SameName(a.Photo, p.Name) {
			names = append(names, a.Genres...)
		}
	}
	have := p.genres
	if g.reassign {
		have = nil
	}
	plan := g.names.Plan(have, names, g.addNew)
	return PhotoPlan{Path: p.Path, Name: p.Name, Add: plan.Add, Already: plan.Already, Skipped: plan.Skipped}
}

// addNew lists id as a new genre, once, named as the answer first wrote it.
func (g *planner) addNew(id, name string) {
	if !slices.ContainsFunc(g.fresh, func(n GenreNew) bool { return n.ID == id }) {
		g.fresh = append(g.fresh, GenreNew{ID: id, Name: name, Description: g.descriptions[id]})
	}
}

// withParents is fresh with each new genre's Parent set to the genre the
// answer puts it under, found by ID or name, ignoring case, among genres and
// the other new genres; left empty when it's neither, or the genre itself.
func withParents(fresh []GenreNew, parsed answer, genres map[string]genre) []GenreNew {
	known := map[string]string{}
	for _, g := range genres {
		known[strings.ToLower(g.ID)], known[strings.ToLower(g.Name)] = g.ID, g.ID
	}
	for _, n := range fresh {
		known[strings.ToLower(n.ID)], known[strings.ToLower(n.Name)] = n.ID, n.ID
	}
	parents := map[string]string{}
	for _, d := range parsed.NewGenres {
		name := strings.ToLower(strings.TrimSpace(d.Parent))
		if id := plugin.GroupID(plugin.CleanGroupName(d.Genre)); id != "" && name != "" {
			parents[id] = cmp.Or(known[name], known[plugin.GroupID(plugin.CleanGroupName(d.Parent))])
		}
	}
	out := make([]GenreNew, 0, len(fresh))
	for _, n := range fresh {
		if parent := parents[n.ID]; parent != n.ID {
			n.Parent = parent
		}
		out = append(out, n)
	}
	return out
}

// SuggestedPhoto is the genres to add to one photo file, by ID, or with
// Reassign its genres from now on.
type SuggestedPhoto struct {
	Path   string   `json:"path"`
	Genres []string `json:"genres"`
}

// Suggestions is what Genre Suggestions saves, as the review left it: the
// new genres to make, each with its parent when it's a subgenre, and the
// genres to add to each photo.
type Suggestions struct {
	NewGenres []NewGenre       `json:"newGenres"`
	Photos    []SuggestedPhoto `json:"photos"`
	// Reassign replaces each photo's genres with the ones listed, instead of
	// adding them.
	Reassign bool `json:"reassign"`
}

// SuggestionsResult says where Genre Suggestions' changes were saved: in
// the changes waiting for Commit.
type SuggestionsResult struct {
	plugin.Saved
	// NewGenres is how many genres were made.
	NewGenres int `json:"newGenres"`
	// Photos is how many photo files got genres; the others already had them.
	Photos int `json:"photos"`
}

// apply makes the new genres and adds the genres to each photo (or with
// s.Reassign makes them its genres), all as one save in the changes waiting
// for Commit. Nothing is saved when a genre can't be made, a photo can't be
// read, or a reassigned photo would be left without genres.
func (s *server) apply(ctx context.Context, sg Suggestions) (SuggestionsResult, error) {
	if len(sg.Photos) == 0 || len(sg.Photos) > maxPhotos {
		return SuggestionsResult{}, failf(http.StatusBadRequest, "Add genres to 1 to %d photos at a time.", maxPhotos)
	}
	save := plugin.GroupSave{Folder: Kind.Folder}
	for _, p := range sg.Photos {
		if sg.Reassign && len(p.Genres) == 0 {
			return SuggestionsResult{}, failf(http.StatusBadRequest, "Give %s at least one genre, or leave it out.", p.Path)
		}
		save.Members = append(save.Members, plugin.MemberEdit{Path: strings.TrimSpace(p.Path), IDs: p.Genres, Replace: sg.Reassign})
	}
	genres, _, err := readGenres(ctx, s.data)
	if err != nil {
		return SuggestionsResult{}, err
	}
	taken, err := s.data.TakenNames(ctx)
	if err != nil {
		return SuggestionsResult{}, err
	}
	if save.New, err = newGenreFiles(genres, maps.Clone(taken), sg.NewGenres); err != nil {
		return SuggestionsResult{}, err
	}
	saved, err := s.groups.Save(ctx, save)
	if err != nil {
		return SuggestionsResult{}, err
	}
	if len(saved.Changes) == 0 {
		return SuggestionsResult{}, failf(http.StatusConflict, "Those photos already have those genres, so there's nothing to change.")
	}
	return SuggestionsResult{Saved: saved.Saved, NewGenres: len(save.New), Photos: saved.Photos}, nil
}
