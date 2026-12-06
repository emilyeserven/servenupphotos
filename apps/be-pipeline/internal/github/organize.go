package github

import (
	"bytes"
	"cmp"
	"context"
	"encoding/json"
	"math"
	"net/http"
	"path"
	"regexp"
	"slices"
	"sort"
	"strings"
	"unicode/utf8"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
)

// Kind is a way of organizing photos: albums, tags or photographic genres.
// Each album, tag or genre is one JSON file in its kind's folder, named by
// its ID, and CI combines them into the kind's AllFile. Each album, tag and
// genre file lists its photos (see ListsPhotos); the photo files don't list
// them.
// An album, tag or genre may have one parent of its own kind, by ID.
type Kind struct {
	// Name is the kind's singular name, as shown: "album", "tag" or "genre".
	Name string
	// Folder is the data folder's subfolder of the kind's files.
	Folder string
	// AllFile is the combined list of the kind's files, rebuilt by CI.
	AllFile string
	// ListsPhotos is true for a kind whose files list their photos by ID in
	// "photos", as albums, tags and genres do, instead of each photo file listing them in its
	// key named Folder (see members.go). The pipeline's answers still give
	// each photo its IDs under that key, so pages read and save them as they
	// did.
	ListsPhotos bool
}

// The kinds, which share one namespace of IDs and names so a photo's albums,
// tags and genres never collide.
var (
	Albums = Kind{Name: "album", Folder: "albums", AllFile: "ALLALBUMS.json", ListsPhotos: true}
	// Tags are the Tags plugin's data kind (plugins/tags), named here for
	// the tag routes and tag tools the host still answers until they move
	// into the plugin.
	Tags = Kind{Name: "tag", Folder: "tags", AllFile: "ALLTAGS.json", ListsPhotos: true}
	// Genres are the photographic genres, such as street or landscape: the
	// Genres plugin's data kind (plugins/genres), named here for the genre
	// routes the host still answers until they move into the plugin.
	Genres = Kind{Name: "genre", Folder: "genres", AllFile: "ALLGENRES.json", ListsPhotos: true}
	kinds  = []Kind{Albums}
)

// organizeKinds is the host's kinds, then each plugin kind whose files list
// their photos (pluginMemberKinds), such as genres: every kind that shares
// the one namespace of IDs and names.
func organizeKinds() []Kind {
	return slices.Concat(kinds, pluginMemberKinds())
}

// KindByFolder returns the kind whose folder is folder, such as "albums".
func KindByFolder(folder string) (Kind, bool) {
	for _, k := range organizeKinds() {
		if k.Folder == folder {
			return k, true
		}
	}
	return Kind{}, false
}

// groupIDPattern is an album or tag ID: lowercase letters, numbers and
// single dashes, which is also its file name.
var groupIDPattern = regexp.MustCompile(`^[a-z0-9]+(-[a-z0-9]+)*$`)

const (
	maxGroupIDLength          = 100
	maxGroupNameLength        = 100
	maxGroupDescriptionLength = 1000
)

// NewGroup is an album or tag to create.
type NewGroup struct {
	// ID is its file name and what photos list it by.
	ID          string `json:"id"`
	Name        string `json:"name"`
	Description string `json:"description"`
	// Parent is the ID of an album's parent album, of a tag's parent tag
	// (the more general tag it's a kind of), or of a subgenre's genre, such as
	// "architecture" for "traditional-architecture"; empty for none.
	Parent string `json:"parent,omitempty"`
	// Hidden makes a new album hidden on the portfolio from the start, so it
	// isn't listed or given a page until it's shown on its album page. Only
	// albums can be hidden.
	Hidden bool `json:"hidden,omitempty"`
}

// HasParents says whether kind's files can name a parent of the same kind:
// albums, tags and genres all can.
func HasParents(kind Kind) bool {
	return kind == Albums || kind == Tags || kind == Genres
}

// groupJSON is the content of an album or tag file, as read.
type groupJSON struct {
	ID          string  `json:"id"`
	Name        string  `json:"name"`
	Description string  `json:"description"`
	Parent      *string `json:"parent,omitempty"`
	// Order is an album's place among the albums, or a genre's among the
	// genres, 1 first.
	Order *int `json:"order,omitempty"`
	// SpotlightZones are the IDs of the portfolio's spots that show an
	// album's photos, such as "homepage".
	SpotlightZones []string `json:"spotlightZones,omitempty"`
	// SpotlightUpdated is the day, as YYYY-MM-DD, each of SpotlightZones was
	// last given to this album on the Site Spotlight page.
	SpotlightUpdated map[string]string `json:"spotlightUpdated,omitempty"`
	// SpotlightOrientation says, for each of those spots by ID, which photos
	// it puts first (see SpotlightOrientations).
	SpotlightOrientation map[string]string `json:"spotlightOrientation,omitempty"`
	// PhotoOrder is the IDs of an album's photos in the order the portfolio
	// shows them.
	PhotoOrder []int `json:"photoOrder,omitempty"`
	// Covers is the IDs of up to 5 photos that stand for an album on the
	// portfolio's Albums page.
	Covers []int `json:"covers,omitempty"`
	// Layout is an album's rows of photos, each with Markdown text above and
	// below it, as its portfolio page shows them.
	Layout []AlbumRow `json:"layout,omitempty"`
	// Hidden is true for an album the portfolio doesn't list or give a page.
	Hidden bool `json:"hidden,omitempty"`
	// Favorite is true for a tag pinned to the top of the tag lists.
	Favorite bool `json:"favorite,omitempty"`
	// Photos is the IDs of an album's, tag's or genre's photos, in order, for a kind whose files
	// list their photos (see Kind.ListsPhotos).
	Photos []int `json:"photos,omitempty"`
}

// albumJSON is the content of an album file, as written: it always lists its
// parent, null for a top-level album.
type albumJSON struct {
	ID          string  `json:"id"`
	Name        string  `json:"name"`
	Description string  `json:"description"`
	Parent      *string `json:"parent"`
	// Order is the album's place among the albums, 1 first; missing until
	// the albums are reordered.
	Order *int `json:"order,omitempty"`
	// SpotlightZones are the IDs of the portfolio's spots that show the
	// album's photos; missing while it's in none.
	SpotlightZones []string `json:"spotlightZones,omitempty"`
	// SpotlightUpdated is the day, as YYYY-MM-DD, each spot was last given
	// to the album; missing until one is picked on the Site Spotlight page.
	SpotlightUpdated map[string]string `json:"spotlightUpdated,omitempty"`
	// SpotlightOrientation says, for each of those spots by ID, which photos
	// it puts first; missing or empty while each matches the screen.
	SpotlightOrientation map[string]string `json:"spotlightOrientation,omitempty"`
	// PhotoOrder is the IDs of the album's photos in the order the portfolio
	// shows them; missing or empty while they're in the default order.
	PhotoOrder []int `json:"photoOrder,omitempty"`
	// Covers is the IDs of up to 5 photos that stand for the album on the
	// portfolio's Albums page; missing or empty for its first 5 photos.
	Covers []int `json:"covers,omitempty"`
	// Layout is the album's rows of photos with Markdown text above and below
	// each; missing or empty for one photo after another.
	Layout []AlbumRow `json:"layout,omitempty"`
	// Hidden is true for an album the portfolio doesn't list or give a page;
	// missing or false while it's shown.
	Hidden bool `json:"hidden,omitempty"`
	// Favorite is only for tags; albums never set it.
	Favorite bool `json:"favorite,omitempty"`
	// Photos is the IDs of the album's photos, in order of ID (see
	// Kind.ListsPhotos); PhotoOrder is the order the portfolio shows them in.
	Photos []int `json:"photos,omitempty"`
}

// fileContent is g as kind's files are written.
func fileContent(kind Kind, g groupJSON) any {
	if kind == Albums {
		return albumJSON(g)
	}
	return g
}

// Group is one album or tag file.
type Group struct {
	ID          string `json:"id"`
	Name        string `json:"name"`
	Description string `json:"description,omitempty"`
	// Parent is an album's parent album's ID, a tag's parent tag's ID, or a
	// subgenre's genre's ID; empty at the top level.
	Parent string `json:"parent,omitempty"`
	// Order is an album's place among the albums, or a genre's among the
	// genres, 1 first, or 0 when it hasn't been given one, which puts it
	// after the ones that have.
	Order int `json:"order,omitempty"`
	// SpotlightZones are the IDs of the portfolio's spots that show an
	// album's photos, such as "homepage".
	SpotlightZones []string `json:"spotlightZones,omitempty"`
	// SpotlightUpdated is the day, as YYYY-MM-DD, each spot in
	// SpotlightZones was given to the album; a spot is missing when it was
	// picked before these days were kept.
	SpotlightUpdated map[string]string `json:"spotlightUpdated,omitempty"`
	// SpotlightOrientation says, for each of those spots by ID, which photos
	// it puts first, "screen" or "none"; a spot left out matches the screen.
	SpotlightOrientation map[string]string `json:"spotlightOrientation,omitempty"`
	// PhotoOrder is the IDs of an album's photos in the order the portfolio
	// shows them, set on its page; empty for the default order.
	PhotoOrder []int `json:"photoOrder,omitempty"`
	// Covers is the IDs of up to 5 photos that stand for an album on the
	// portfolio's Albums page; empty for its first 5 photos.
	Covers []int `json:"covers,omitempty"`
	// Layout is an album's rows of photos with Markdown text above and below
	// each, set on its page; empty for one photo after another.
	Layout []AlbumRow `json:"layout,omitempty"`
	// Hidden is true for an album the portfolio doesn't list or give a page,
	// along with the albums inside it.
	Hidden bool `json:"hidden,omitempty"`
	// Favorite is true for a favorite tag, which the pipeline's and the
	// portfolio's tag lists show first.
	Favorite bool `json:"favorite,omitempty"`
	// Photos is the IDs of an album's, tag's or genre's photos, in order; empty for a kind
	// whose photos list it (see Kind.ListsPhotos).
	Photos []int  `json:"photos,omitempty"`
	Path   string `json:"path"`
	// FileURL is the file's page on GitHub; empty while its latest change is
	// only pending.
	FileURL string `json:"fileUrl"`
	// InFlight is true when the file isn't on the base branch yet: it's on
	// the photo data pull request's branch, or only pending.
	InFlight bool `json:"inFlight"`
	// Error says why the file couldn't be read; ID is then its file name.
	Error string `json:"error,omitempty"`
}

// OrganizeResult is every album, tag and genre on the base branch and in
// flight.
type OrganizeResult struct {
	Repo   string `json:"repo"`
	Folder string `json:"folder"`
	Branch string `json:"branch"`
	// PullRequest is nil when no photo data pull request is open.
	PullRequest *InFlightPullRequest `json:"pullRequest"`
	Albums      []Group              `json:"albums"`
	Tags        []Group              `json:"tags"`
	Genres      []Group              `json:"genres"`
}

// Organize lists the albums, tags and genres as the next Commit will have them, with
// the ones only on the base branch, sorted by their order and then by name.
func (c *Client) Organize(ctx context.Context, gh settings.GitHub) (OrganizeResult, error) {
	w, perr := c.workspace(ctx, gh)
	if perr != nil {
		return OrganizeResult{}, perr
	}
	result := OrganizeResult{Repo: w.t.repo.FullName, Folder: w.root, Branch: w.t.base, PullRequest: w.inFlightPullRequest()}
	groups := w.groups()
	result.Albums, result.Tags, result.Genres = groups[Albums.Folder], groups[Tags.Folder], groups[Genres.Folder]
	return result, nil
}

// CreateGroup saves group as a new kind file, <folder>/<kind folder>/<id>.json,
// in the pending changes, as Publish does. It fails when an album, tag or
// genre already has the same ID or name, ignoring case.
func (c *Client) CreateGroup(ctx context.Context, gh settings.GitHub, kind Kind, group NewGroup) (PublishResult, error) {
	content, perr := validGroup(kind, group)
	if perr != nil {
		return PublishResult{}, perr
	}
	w, perr := c.workspace(ctx, gh)
	if perr != nil {
		return PublishResult{}, perr
	}
	groups := w.groups()
	if perr := checkCollision(groups, group); perr != nil {
		return PublishResult{}, perr
	}
	if content.Parent != nil {
		if perr := checkParent(kind, groups[kind.Folder], content.ID, *content.Parent); perr != nil {
			return PublishResult{}, perr
		}
	}
	file := w.root + "/" + kind.Folder + "/" + content.ID + ".json"
	b, err := json.MarshalIndent(fileContent(kind, content), "", "  ")
	if err != nil {
		return PublishResult{}, publishErr(http.StatusInternalServerError, "Couldn't encode the %s.", kind.Name)
	}
	return c.saveNewFile(w, file, append(b, '\n'))
}

// validGroup checks group and returns it trimmed, as it will be saved.
func validGroup(kind Kind, group NewGroup) (groupJSON, *PublishError) {
	g := groupJSON{
		ID:          strings.TrimSpace(group.ID),
		Name:        strings.TrimSpace(group.Name),
		Description: strings.TrimSpace(group.Description),
	}
	switch {
	case g.Name == "":
		return g, publishErr(http.StatusBadRequest, "Give the %s a name.", kind.Name)
	case utf8.RuneCountInString(g.Name) > maxGroupNameLength:
		return g, publishErr(http.StatusBadRequest, "Keep the name to %d characters.", maxGroupNameLength)
	case len(g.ID) > maxGroupIDLength || !groupIDPattern.MatchString(g.ID):
		return g, publishErr(http.StatusBadRequest,
			"Use an ID of up to %d lowercase letters and numbers, with single dashes between words.", maxGroupIDLength)
	case utf8.RuneCountInString(g.Description) > maxGroupDescriptionLength:
		return g, publishErr(http.StatusBadRequest, "Keep the description to %d characters.", maxGroupDescriptionLength)
	case kind == Tags && g.Name != g.ID:
		return g, publishErr(http.StatusBadRequest,
			"Write a tag's name in lowercase kebab-case, the same as its ID, such as %q.", g.ID)
	}
	if parent := strings.TrimSpace(group.Parent); parent != "" {
		if !HasParents(kind) {
			return g, publishErr(http.StatusBadRequest, "Only albums, tags and genres can have a parent.")
		}
		g.Parent = &parent
	}
	if group.Hidden {
		if kind != Albums {
			return g, publishErr(http.StatusBadRequest, "Only albums can be hidden on the portfolio.")
		}
		g.Hidden = true
	}
	return g, nil
}

// checkParent fails unless parent is one of groups, kind's albums or tags,
// and making it id's parent leaves none its own ancestor.
func checkParent(kind Kind, groups []Group, id, parent string) *PublishError {
	parents := map[string]string{}
	names := map[string]string{}
	for _, g := range groups {
		parents[g.ID], names[g.ID] = g.Parent, g.Name
	}
	if _, ok := parents[parent]; !ok {
		return publishErr(http.StatusBadRequest, "There's no %s with the ID %q to be the parent.", kind.Name, parent)
	}
	parents[id] = parent
	seen := map[string]bool{}
	for at := id; at != ""; at = parents[at] {
		if seen[at] {
			return publishErr(http.StatusConflict,
				"%q is inside %q already, so it can't be its parent.", cmp.Or(names[parent], parent), cmp.Or(names[id], id))
		}
		seen[at] = true
	}
	return nil
}

// AlbumParentResult says where an album's or tag's new parent was saved.
type AlbumParentResult struct {
	pendingSave
	Path string `json:"path"`
	// Changed is false when it already had that parent, so nothing
	// was saved.
	Changed bool `json:"changed"`
}

// SetGroupParent makes parent, an album or tag ID of kind, the parent of the
// album or tag id, or puts it at the top level when parent is empty, in the
// pending changes. Only the file's "parent" changes. It fails for a kind
// without parents, and when that would make one its own ancestor.
func (c *Client) SetGroupParent(ctx context.Context, gh settings.GitHub, kind Kind, id, parent string) (AlbumParentResult, error) {
	if !HasParents(kind) {
		return AlbumParentResult{}, publishErr(http.StatusBadRequest, "Only albums, tags and genres can have a parent.")
	}
	id, parent = strings.TrimSpace(id), strings.TrimSpace(parent)
	w, perr := c.workspace(ctx, gh)
	if perr != nil {
		return AlbumParentResult{}, perr
	}
	groups := w.groups()[kind.Folder]
	album, perr := readableGroup(kind, groups, id)
	if perr != nil {
		return AlbumParentResult{}, perr
	}
	value := []byte("null")
	if parent != "" {
		if perr := checkParent(kind, groups, id, parent); perr != nil {
			return AlbumParentResult{}, perr
		}
		value, _ = json.Marshal(parent)
	}
	current, _ := w.groupFile(album.Path)
	content, err := setTopLevel(current, parentKey, value)
	if err != nil {
		return AlbumParentResult{}, publishErr(http.StatusConflict, "%s: %s", album.Path, err)
	}
	result := AlbumParentResult{Path: album.Path, pendingSave: w.pendingSave(nil)}
	if bytes.Equal(content, current) {
		return result, nil
	}
	if result.pendingSave, perr = c.saveFiles(w, []ScanChange{{Path: album.Path, Before: current, After: content}}); perr != nil {
		return AlbumParentResult{}, perr
	}
	result.Changed = true
	return result, nil
}

// parentKey is the album or tag file field that holds its parent's ID.
const parentKey = "parent"

// findGroup returns the album or tag in groups with id.
func findGroup(groups []Group, id string) (Group, bool) {
	for _, g := range groups {
		if g.ID == id {
			return g, true
		}
	}
	return Group{}, false
}

// checkCollision fails when an album or tag in groups has group's ID or name,
// ignoring case and surrounding spaces.
func checkCollision(groups map[string][]Group, group NewGroup) *PublishError {
	id, name := strings.TrimSpace(group.ID), strings.TrimSpace(group.Name)
	for _, k := range organizeKinds() {
		for _, g := range groups[k.Folder] {
			switch {
			case strings.EqualFold(g.ID, id):
				return publishErr(http.StatusConflict, "The %s %q already has the ID %q. Pick another ID.", k.Name, g.Name, g.ID)
			case g.Name != "" && strings.EqualFold(strings.TrimSpace(g.Name), name):
				return publishErr(http.StatusConflict, "There's already a %s named %q. Pick another name.", k.Name, g.Name)
			}
		}
	}
	return nil
}

// groups is every album, tag and genre file, and every file of a plugin kind
// that lists its photos, as the next Commit will have it, and
// the ones only on the base branch, keyed by kind folder and sorted by order
// (ones without one after) and then by name.
func (w *workspace) groups() map[string][]Group {
	out := map[string][]Group{}
	for _, k := range organizeKinds() {
		folder := w.root + "/" + k.Folder
		paths := w.paths(folder, k.AllFile)
		for _, p := range w.basePaths(folder, k.AllFile) {
			if _, staged := w.staged[p]; !staged && !slices.Contains(paths, p) {
				paths = append(paths, p)
			}
		}
		groups := make([]Group, 0, len(paths))
		for _, p := range paths {
			groups = append(groups, w.readGroup(p))
		}
		sort.Slice(groups, func(i, j int) bool { return groupBefore(groups[i], groups[j]) })
		out[k.Folder] = groups
	}
	return out
}

// groupBefore is whether a goes before b: by order, ones without one after,
// then by name and ID.
func groupBefore(a, b Group) bool {
	if ra, rb := orderRank(a.Order), orderRank(b.Order); ra != rb {
		return ra < rb
	}
	an, bn := strings.ToLower(a.Name), strings.ToLower(b.Name)
	if an != bn {
		return an < bn
	}
	return a.ID < b.ID
}

// orderRank ranks a group without an order, 0, after every group with one.
func orderRank(order int) int {
	if order <= 0 {
		return math.MaxInt
	}
	return order
}

// groupFile is p's content as the next Commit will have it, or as the base
// branch has it when it's only there, or why it couldn't be read.
func (w *workspace) groupFile(p string) ([]byte, string) {
	if _, ok := w.file(p); ok {
		data, msg := w.json(p)
		return data, msg
	}
	f := w.base.files[p]
	if f.err == "" && !json.Valid(f.content) {
		return nil, "The file isn't valid JSON."
	}
	return f.content, f.err
}

// readGroup is the album or tag file at p.
func (w *workspace) readGroup(p string) Group {
	g := Group{Path: p, FileURL: w.fileURL(p), InFlight: !w.onBase(p)}
	if _, ok := w.file(p); !ok {
		g.FileURL = blobURL(w.t, w.t.base, p)
	}
	g.ID = strings.TrimSuffix(path.Base(p), path.Ext(p))
	data, msg := w.groupFile(p)
	if msg != "" {
		g.Error = msg
		return g
	}
	var content groupJSON
	if json.Unmarshal(data, &content) != nil {
		g.Error = "The file isn't a JSON object."
		return g
	}
	if id := strings.TrimSpace(content.ID); id != "" {
		g.ID = id
	}
	g.Name, g.Description = strings.TrimSpace(content.Name), strings.TrimSpace(content.Description)
	if content.Parent != nil {
		g.Parent = strings.TrimSpace(*content.Parent)
	}
	if content.Order != nil {
		g.Order = *content.Order
	}
	g.SpotlightZones, g.SpotlightUpdated, g.PhotoOrder = content.SpotlightZones, content.SpotlightUpdated, content.PhotoOrder
	g.SpotlightOrientation = content.SpotlightOrientation
	g.Covers, g.Layout, g.Hidden = content.Covers, content.Layout, content.Hidden
	g.Favorite, g.Photos = content.Favorite, content.Photos
	return g
}
