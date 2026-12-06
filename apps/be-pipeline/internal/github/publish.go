package github

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"maps"
	"net/http"
	pathpkg "path"
	"regexp"
	"strconv"
	"strings"
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/colors"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/exif"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
)

// BranchPrefix starts the name of every branch Commit creates, when it opens
// the photo data pull request.
const BranchPrefix = "photo-data/"

// PullRequestTitle is the title of the photo data pull request, which Commit
// opens when none is open.
const PullRequestTitle = "Add photo data"

const pullRequestBody = "Photo data saved from the servenupphotos pipeline. " +
	"Each Commit adds the photo data saved since the last one to this pull request, until it is merged or closed."

// Photo is one photo's data to publish.
type Photo struct {
	// Name is the JSON file's name, with or without the .json extension.
	Name string `json:"name"`
	// File is the photo's original file name.
	File      string         `json:"file"`
	Sanitized exif.Sanitized `json:"sanitized"`
	// Albums, Tags and Genres are the IDs of the albums, tags and
	// photographic genres to save the photo in; none when they're left out.
	// They're saved in the album, tag and genre files (see
	// Kind.ListsPhotos).
	Albums []string `json:"albums,omitempty"`
	Tags   []string `json:"tags,omitempty"`
	Genres []string `json:"genres,omitempty"`
	// Places are where the photo was taken, as places from PLACES.json;
	// none when they're left out. They're saved in the photo's file of the
	// Places plugin's places-photos (see plugin.DataKind.PhotoKey).
	Places []PhotoPlace `json:"places,omitempty"`
	// PhotoKeys are the photo's values of the plugins' other photo keys, by
	// key, such as its "customLens" (the Custom Lenses plugin's); none when
	// left out. Each is saved in the photo's file of the kind that keeps it
	// (see plugin.DataKind.PhotoKey).
	PhotoKeys map[string]json.RawMessage `json:"photoKeys,omitempty"`
	// NoGPS marks a photo that won't have a GPS position on purpose, as
	// ticked on the Photo page; saved as the file's "noGps".
	NoGPS bool `json:"noGps,omitempty"`
	// Colors is the photo's color summary, which the backend reads from its
	// original in R2; nil when it couldn't, and the file has no "colors".
	Colors *colors.Summary `json:"-"`
	// PerceptualHash is the photo's perceptual hash (see
	// PerceptualHashField), which the backend reads from its Small version
	// in R2; nil when it couldn't, and the photo isn't checked for near
	// duplicates.
	PerceptualHash *string `json:"-"`
}

// PhotoPlace is one place a photo was taken at, from PLACES.json, and how
// the photo relates to it, so "In Gyeongbokgung Palace by Geunjeongmun Gate"
// is two: {"in", "gyeongbokgung-palace"} and {"by", "geunjeongmun-gate"}.
type PhotoPlace struct {
	// Relation is a preposition such as "in", "at", "by" or "near", or ""
	// for none.
	Relation string `json:"relation"`
	// ID is the place's ID in PLACES.json.
	ID string `json:"id"`
}

// photoJSON is the content of a published file. The ID, title and comment
// come first, where they're easy to find and edit, hiding the embedded ones.
type photoJSON struct {
	// ID is the photo's number, unique among the photo files (see idField).
	// It is nil in the list of fields Backfill adds, which numbers them
	// itself.
	ID      *int    `json:"id"`
	Title   *string `json:"title"`
	Comment *string `json:"comment"`
	// AltText is a short description of what the photo shows, for screen
	// readers (see PhotoAltTextKey); nil until one is written.
	AltText *string `json:"altText"`
	// Notes is the photographer-only notes: text kept for the pipeline, such
	// as what a photo shows that isn't a tag. The portfolio's build leaves it
	// out.
	Notes *string `json:"notes"`
	File  string  `json:"file"`
	// AddedDate is when the photo went on the portfolio (see addedField), or
	// nil while it's a draft.
	AddedDate *string `json:"addedDate"`
	exif.Sanitized
	// The photo's albums, tags, photographic genres and places aren't here:
	// each album, tag and genre file lists its photos (see Kind.ListsPhotos),
	// and the Places plugin keeps its places.
	// NoGPS marks a photo that won't have a GPS position on purpose, such
	// as a studio photo, set on the Photo page. Needs Attention leaves it
	// out of its rows for photos without GPS and without a place.
	NoGPS bool `json:"noGps"`
	// SpotlightZones are the IDs of the spots on the portfolio the photo is
	// spotlighted in, such as "homepage", the homepage's background. They're
	// picked on the Site Spotlight page.
	SpotlightZones []string `json:"spotlightZones"`
	// SpotlightFocus is the point of the photo to keep in view where a
	// spotlight zone crops it to a screen of the other shape, such as a
	// landscape photo behind the homepage on a phone; nil for its middle.
	SpotlightFocus *SpotlightFocus `json:"spotlightFocus"`
	// SpotlightPlacement is where on the screen a spotlight zone puts the
	// focus point, as percentages of the screen's width and height from its
	// top left corner, such as {50, 80} for low in the middle; nil for the
	// screen's middle.
	SpotlightPlacement *SpotlightFocus `json:"spotlightPlacement"`
	// SocialPosts are the photo's posts on social media, posted or
	// scheduled, written on the Photo page.
	SocialPosts []SocialPost `json:"socialPosts"`
	// ReEdit marks a photo to edit again, such as in Lightroom, with why;
	// nil when it isn't marked. It's set on the Photo page, and replacing the
	// photo's image there clears it.
	ReEdit *ReEdit `json:"reEdit"`
	// PerceptualHash is the photo's perceptual hash (see
	// PerceptualHashField). Like Colors it's left out of newPhotoJSON's
	// defaults; Find near duplicates on the Compare page adds it.
	PerceptualHash *string `json:"perceptualHash,omitempty"`
	// Colors is the photo's color summary (see ColorsField), last as it's
	// long. It's left out of newPhotoJSON's defaults, so Backfill doesn't add
	// it; Update Data's Colors does.
	Colors *colors.Summary `json:"colors,omitempty"`
}

// ReEdit is a photo's mark for re-editing.
type ReEdit struct {
	// Reason is why the photo needs editing again, such as "Too warm"; ""
	// when none was given.
	Reason string `json:"reason"`
	// Date is the day it was marked, as YYYY-MM-DD.
	Date string `json:"date"`
}

// SocialPost is one post of a photo on social media, such as on Instagram.
type SocialPost struct {
	// Platform is where it's posted, such as "instagram".
	Platform string `json:"platform"`
	// Status is "planned", while it still has to be put on the site, or
	// "scheduled", once it is: posted, or scheduled there to post.
	Status string `json:"status"`
	// Date is the day it's posted or scheduled for, as YYYY-MM-DD, or nil
	// when it isn't known.
	Date *string `json:"date"`
	// URL is the post's link, or "" before it's posted.
	URL string `json:"url"`
	// Caption is the post's text, without its hashtags.
	Caption string `json:"caption"`
	// Hashtags are the post's hashtags, without their "#".
	Hashtags []string `json:"hashtags"`
}

// SpotlightFocus is a point of a photo, as percentages of its width and
// height from its top left corner.
type SpotlightFocus struct {
	X float64 `json:"x"`
	Y float64 `json:"y"`
}

// newPhotoJSON is the content of a new photo file. It is also the list of
// fields every photo file should have, with their defaults: Backfill adds
// the ones an older file is missing from newPhotoJSON("", exif.Sanitized{}).
// Give a new field its default here, such as an empty list rather than nil.
func newPhotoJSON(file string, s exif.Sanitized) photoJSON {
	if s.ExifOriginals == nil {
		s.ExifOriginals = map[string]json.RawMessage{}
	}
	return photoJSON{
		Title: s.Title, Comment: s.Comment, AltText: s.AltText, Notes: s.Notes, File: file, Sanitized: s,
		SpotlightZones: []string{}, SocialPosts: []SocialPost{},
	}
}

// PublishResult says where a photo's JSON went: into the pending changes,
// for the next Commit to commit to the photo data pull request.
type PublishResult struct {
	Path string `json:"path"`
	// PullRequestURL and PullRequestNumber are the open photo data pull
	// request's; empty when none is open, and Commit will open one.
	PullRequestURL    string `json:"pullRequestUrl,omitempty"`
	PullRequestNumber int    `json:"pullRequestNumber,omitempty"`
	// Data is the JSON saved, so pages can show it before Commit rebuilds the
	// combined lists with it.
	Data json.RawMessage `json:"data"`
	// Changes are the group files the save changed besides the photo's,
	// before and after, such as the genres that now list it; left out when
	// there are none.
	Changes []ScanChange `json:"changes,omitempty"`
	// Plugins is what each switched-on plugin's PhotoSaved returned for the
	// photo, by plugin ID, such as the compare group the Compare plugin put
	// it in with the photos it looks like; left out when none returned
	// anything.
	Plugins map[string]any `json:"plugins,omitempty"`
}

// PublishError is a failed publish, with a message fit to show and the HTTP
// status that best describes it.
type PublishError struct {
	Status  int
	Message string
	// GitHub is GitHub's own answer, when a GitHub call failed, so the page
	// can show exactly what went wrong.
	GitHub *Failure
	// SuggestedName is a file name, without .json, that no photo has yet,
	// offered as the new name when the one asked for is taken.
	SuggestedName string
}

func (e *PublishError) Error() string { return e.Message }

func publishErr(status int, format string, args ...any) *PublishError {
	return &PublishError{Status: status, Message: fmt.Sprintf(format, args...)}
}

// fileNamePattern allows plain file names only, so a name can't climb out of
// the folder or hide a file.
var fileNamePattern = regexp.MustCompile(`^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$`)

// pullRequest is the part of a GitHub pull request Publish uses.
type pullRequest struct {
	Number  int    `json:"number"`
	HTMLURL string `json:"html_url"`
	Head    struct {
		Ref  string `json:"ref"`
		Repo *struct {
			FullName string `json:"full_name"`
		} `json:"repo"`
	} `json:"head"`
}

// target is where the photo data goes: one repository and base branch.
type target struct {
	owner, name, token string
	repo               repoInfo
	base               string
}

// Publish saves photo as <folder>/photos/<name>.json in the pending changes,
// for the next Commit to commit to the photo data pull request (opening one
// when none is open), with the next photo ID, and dated as added now unless
// it's a draft. It never overwrites a file that already exists.
func (c *Client) Publish(ctx context.Context, gh settings.GitHub, photo Photo) (PublishResult, error) {
	folder, perr := photoFolder(gh.Folder)
	if perr != nil {
		return PublishResult{}, perr
	}
	path, perr := filePath(folder, photo.Name)
	if perr != nil {
		return PublishResult{}, perr
	}
	w, perr := c.workspace(ctx, gh)
	if perr != nil {
		return PublishResult{}, perr
	}
	if perr := w.ensureAbsent(path); perr != nil {
		perr.SuggestedName = w.freeName(path)
		return PublishResult{}, perr
	}
	data := newPhotoJSON(photo.File, photo.Sanitized)
	id := w.nextID(folder)
	data.ID = &id
	data.NoGPS = photo.NoGPS
	data.Colors, data.PerceptualHash = photo.Colors, photo.PerceptualHash
	content, err := json.MarshalIndent(data, "", "  ")
	if err != nil {
		return PublishResult{}, publishErr(http.StatusInternalServerError, "Couldn't encode the photo data.")
	}
	groups, perr := newPhotoMembers(w, id, photo)
	if perr != nil {
		return PublishResult{}, perr
	}
	keyed, perr := newPhotoKeys(w, id, photo)
	if perr != nil {
		return PublishResult{}, perr
	}
	groups = append(groups, keyed...)
	return c.saveNewFile(w, path, w.stampAdded(append(content, '\n'), c.now()), groups...)
}

// newPhotoKeys is the files of the kinds with a photo key that hold a new
// photo's places and its other photo keys (Photo.PhotoKeys), with id.
func newPhotoKeys(w *workspace, id int, photo Photo) ([]ScanChange, *PublishError) {
	keys := maps.Clone(photo.PhotoKeys)
	if keys == nil {
		keys = map[string]json.RawMessage{}
	}
	delete(keys, photoPlacesKey)
	if len(photo.Places) > 0 {
		keys[photoPlacesKey], _ = json.Marshal(photo.Places)
	}
	return w.photoKeyChanges(id, keys)
}

// newPhotoMembers is the album, tag and genre files that list a new photo,
// with id, in photo's albums, tags and genres (see Kind.ListsPhotos).
func newPhotoMembers(w *workspace, id int, photo Photo) ([]ScanChange, *PublishError) {
	var out []ScanChange
	for _, k := range []struct {
		kind Kind
		ids  []string
	}{{Albums, photo.Albums}, {Tags, photo.Tags}, {Genres, photo.Genres}} {
		changes, perr := w.memberChanges(k.kind, nil, []memberEdit{{photo: id, ids: appendMissing(nil, k.ids)}})
		if perr != nil {
			return nil, perr
		}
		out = append(out, changes...)
	}
	return out, nil
}

// saveNewFile saves content as path, a new file, in the pending changes, with
// groups, the group files the same save changes, such as the genres a new
// photo is in. It fails when path is already on the base branch, the pull
// request's branch or in the pending changes.
func (c *Client) saveNewFile(w *workspace, path string, content []byte, groups ...ScanChange) (PublishResult, error) {
	if perr := w.ensureAbsent(path); perr != nil {
		return PublishResult{}, perr
	}
	files := map[string][]byte{path: content}
	for _, g := range groups {
		files[g.Path] = g.After
	}
	result := PublishResult{Path: path, Data: json.RawMessage(content), Changes: groups}
	if perr := c.save(w, files); perr != nil {
		return PublishResult{}, perr
	}
	if w.pr != nil {
		result.PullRequestURL, result.PullRequestNumber = w.pr.HTMLURL, w.pr.Number
	}
	return result, nil
}

// ensureAbsent fails when path is already a file, on the base branch or as
// the next Commit will have it.
func (w *workspace) ensureAbsent(path string) *PublishError {
	_, there := w.file(path)
	switch {
	case w.onBase(path):
		return publishErr(http.StatusConflict, "%s already exists on %s. Pick another file name.", path, w.t.base)
	case there && w.isPending(path):
		return publishErr(http.StatusConflict, "%s is already saved, waiting for Commit. Pick another file name.", path)
	case there:
		return publishErr(http.StatusConflict, "%s already exists on %s. Pick another file name.", path, w.branch())
	}
	return nil
}

// freeName is the name of the taken file at path, without .json, with the
// lowest number from 2 up added, such as "sunset-2" for "sunset.json", that
// no file in its folder has, cut to fit the 100-character limit on names.
func (w *workspace) freeName(taken string) string {
	dir, stem := pathpkg.Dir(taken), strings.TrimSuffix(pathpkg.Base(taken), ".json")
	for n := 2; ; n++ {
		suffix := "-" + strconv.Itoa(n)
		head := stem
		if len(head)+len(suffix) > 100 {
			head = strings.TrimRight(head[:100-len(suffix)], ".-_")
		}
		candidate := head + suffix
		if w.ensureAbsent(dir+"/"+candidate+".json") == nil {
			return candidate
		}
	}
}

func (c *Client) now() time.Time {
	if c.Now != nil {
		return c.Now()
	}
	return time.Now()
}

// filePath joins a cleaned folder and a file name into a repository path.
func filePath(folder, name string) (string, *PublishError) {
	name = strings.TrimSuffix(strings.TrimSpace(name), ".json")
	if !fileNamePattern.MatchString(name) {
		return "", publishErr(http.StatusBadRequest,
			"Use a file name of letters, numbers, dots, dashes and underscores.")
	}
	return folder + "/" + name + ".json", nil
}

// openPullRequest opens a pull request from branch into the base branch.
func (c *Client) openPullRequest(ctx context.Context, t target, branch string) (*pullRequest, *PublishError) {
	body := map[string]string{"title": PullRequestTitle, "head": branch, "base": t.base, "body": pullRequestBody}
	var pr pullRequest
	res, err := c.do(ctx, http.MethodPost, repoPath(t.owner, t.name)+"/pulls", t.token, body, &pr)
	if perr := check(res, err, "opening the pull request"); perr != nil {
		return nil, perr
	}
	return &pr, nil
}

// check turns a failed GitHub call into a PublishError naming what was being
// done, and returns nil for a 2xx response.
func check(res response, err error, doing string) *PublishError {
	perr := checkStatus(res, err, doing)
	if perr != nil && err == nil {
		perr.GitHub = failureOf(res, doing)
	}
	return perr
}

// checkStatus is check's message for res, without GitHub's answer.
func checkStatus(res response, err error, doing string) *PublishError {
	switch {
	case errors.Is(err, context.DeadlineExceeded):
		return publishErr(http.StatusGatewayTimeout, "Ran out of time %s: GitHub didn't answer before the backend's time limit.", doing)
	case err != nil:
		return publishErr(http.StatusBadGateway, "Couldn't reach GitHub when %s: %v", doing, err)
	case res.Status >= 200 && res.Status < 300:
		return nil
	case res.Status == http.StatusUnauthorized:
		return publishErr(http.StatusBadGateway, tokenRejected)
	case isRateLimited(res):
		return rateLimitErr(res.Header)
	case res.Status == http.StatusForbidden || res.Status == http.StatusNotFound:
		return publishErr(http.StatusBadGateway,
			"The token can't write to this repository. Give it Contents and Pull requests read and write access.")
	default:
		return publishErr(http.StatusBadGateway, "GitHub responded %d when %s%s.", res.Status, doing, githubSaid(res))
	}
}

// readAccess asks for read access, when the token can't read the repository.
const readAccess = "The token can't read this repository. Give it Contents and Pull requests read access."

// readCheck is check for calls that only read, so a 403 or 404 asks for read
// access rather than write access.
func readCheck(res response, err error, doing string) *PublishError {
	if err == nil && (res.Status == http.StatusForbidden || res.Status == http.StatusNotFound) && !isRateLimited(res) {
		return &PublishError{Status: http.StatusBadGateway, Message: readAccess, GitHub: failureOf(res, doing)}
	}
	return check(res, err, doing)
}
