package trips

import (
	"context"
	"encoding/json"
	"errors"
	"maps"
	"net/http"
	"path"
	"strings"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin/jsonfmt"
)

// dataRoot is the data folder the tests' file paths start with.
const dataRoot = "apps/portfolio/src/data"

// placesGH and pullGH stand for the GitHub settings the host's own calls
// took; the test client ignores them.
var placesGH, pullGH any

// emptyLists is a data folder with nothing in it.
var emptyLists = map[string]string{}

// with is files with more over them.
func with(files map[string]string, more map[string]string) map[string]string {
	out := maps.Clone(files)
	maps.Copy(out, more)
	return out
}

// fakeData stands in for the host's plugin.Data over a data folder of
// files by path, keeping what's saved and removed as staged changes.
type fakeData struct {
	files  map[string]string
	staged map[string]stagedFile
}

// stagedFile is a change waiting for Commit: a file's new content, or its
// removal.
type stagedFile struct {
	Content string
	Deleted bool
}

// current is every file with the staged changes over them.
func (d *fakeData) current() map[string]string {
	out := maps.Clone(d.files)
	for p, f := range d.staged {
		if f.Deleted {
			delete(out, p)
		} else {
			out[p] = f.Content
		}
	}
	return out
}

// folderFiles is the readable entry files in folder, by ID: not combined
// lists or baked files.
func (d *fakeData) folderFiles(folder string) map[string]json.RawMessage {
	out := map[string]json.RawMessage{}
	for p, content := range d.current() {
		dir, name := path.Split(p)
		if dir != dataRoot+"/"+folder+"/" || strings.ToUpper(name) == name || strings.HasSuffix(name, ".geo.json") || !json.Valid([]byte(content)) {
			continue
		}
		out[strings.TrimSuffix(name, ".json")] = json.RawMessage(content)
	}
	return out
}

func (d *fakeData) List(_ context.Context, folder string) ([]json.RawMessage, error) {
	return valuesOf(d.folderFiles(folder)), nil
}

func (d *fakeData) Photos(context.Context) ([]json.RawMessage, error) {
	return valuesOf(d.folderFiles("photos")), nil
}

// TakenNames is no names: Trips makes no groups that share the albums' names.
func (d *fakeData) TakenNames(context.Context) (map[string]string, error) {
	return map[string]string{}, nil
}

func (d *fakeData) Save(_ context.Context, folder, id string, entry any) (any, error) {
	b, err := json.Marshal(entry)
	if err != nil {
		return nil, err
	}
	if folder == TripsFolder {
		others := d.folderFiles(folder)
		delete(others, id)
		if msg := tripClash(b, valuesOf(others)); msg != "" {
			return nil, publishErr(http.StatusConflict, "%s", msg)
		}
	}
	file := dataRoot + "/" + folder + "/" + id + ".json"
	content := string(jsonfmt.File(b))
	d.staged[file] = stagedFile{Content: content}
	return savedResult{Path: file, Data: json.RawMessage(content)}, nil
}

func (d *fakeData) Delete(_ context.Context, folder, id string) (any, error) {
	if _, ok := d.folderFiles(folder)[id]; !ok {
		return nil, publishErr(http.StatusNotFound, "There's no file with the ID %q.", id)
	}
	file := dataRoot + "/" + folder + "/" + id + ".json"
	d.staged[file] = stagedFile{Deleted: true}
	return savedResult{Path: file}, nil
}

func (d *fakeData) SaveAll(ctx context.Context, folder string, entries map[string]any) (any, error) {
	for id, entry := range entries {
		if entry == nil {
			d.staged[dataRoot+"/"+folder+"/"+id+".json"] = stagedFile{Deleted: true}
			continue
		}
		b, _ := json.Marshal(entry)
		d.staged[dataRoot+"/"+folder+"/"+id+".json"] = stagedFile{Content: string(jsonfmt.File(b))}
	}
	return map[string]int{"saved": len(entries)}, nil
}

// valuesOf is m's values.
func valuesOf(m map[string]json.RawMessage) []json.RawMessage {
	out := make([]json.RawMessage, 0, len(m))
	for _, v := range m {
		out = append(out, v)
	}
	return out
}

// savedResult is what the stand-in's saves answer: the file and its content.
type savedResult struct {
	Path string          `json:"path"`
	Data json.RawMessage `json:"data"`
}

// fakeRepo is what the last test Commit made.
type fakeRepo struct {
	data      *fakeData
	committed map[string]string
}

// committedTree is each file the last Commit changed, by path.
func (f *fakeRepo) committedTree() map[string]string { return f.committed }

// testClient calls the plugin's saves and Commit the way the host's client
// once did, over a fakeData.
type testClient struct {
	s    *server
	repo *fakeRepo
}

// newMainRepo is a test client over a data folder with files, by path.
func newMainRepo(t *testing.T, files map[string]string) (*fakeRepo, *testClient) {
	t.Helper()
	data := &fakeData{files: maps.Clone(files), staged: map[string]stagedFile{}}
	repo := &fakeRepo{data: data}
	return repo, &testClient{s: &server{data: data}, repo: repo}
}

// result is a save's answer as a savedResult.
func result(got any, err error) (savedResult, error) {
	r, _ := got.(savedResult)
	return r, err
}

func (c *testClient) SaveTripLine(ctx context.Context, _ any, line TripLine) (savedResult, error) {
	return result(c.s.SaveTripLine(ctx, line))
}

func (c *testClient) RouteTripLine(ctx context.Context, _ any, line TripLine, route RouteFunc) (RoutedTripLine, error) {
	c.s.route = route
	return c.s.RouteTripLine(ctx, line)
}

func (c *testClient) SaveTripStory(ctx context.Context, _ any, story TripStory) (savedResult, error) {
	return result(c.s.SaveTripStory(ctx, story))
}

func (c *testClient) DeleteTripStory(ctx context.Context, _ any, id string) (savedResult, error) {
	return result(c.s.DeleteTripStory(ctx, id))
}

func (c *testClient) SaveTrip(ctx context.Context, _ any, trip Trip) (savedResult, error) {
	trip, perr := validTrip(trip)
	if perr != nil {
		return savedResult{}, perr
	}
	return result(c.s.data.Save(ctx, TripsFolder, trip.ID, trip))
}

func (c *testClient) DeleteTrip(ctx context.Context, _ any, id string) (savedResult, error) {
	return result(c.s.data.Delete(ctx, TripsFolder, id))
}

func (c *testClient) CombineTrips(ctx context.Context, _ any, trip Trip, ids []string) (any, error) {
	return c.s.CombineTrips(ctx, trip, ids)
}

// commitResult is what a test Commit counted.
type commitResult struct {
	Counts map[string]int
}

// CommitCombined runs the plugin's Commit over the data folder with its
// staged changes, as the host's Commit does, keeping the files it changed in
// the repo's committedTree.
func (c *testClient) CommitCombined(context.Context, any, any) (commitResult, error) {
	d := c.repo.data
	view := plugin.CommitView{Files: func(folder string) []plugin.CommitEntry {
		var out []plugin.CommitEntry
		for id, data := range d.folderFiles(folder) {
			out = append(out, plugin.CommitEntry{ID: id, Data: data})
		}
		return out
	}}
	for _, p := range d.folderFiles("photos") {
		view.Photos = append(view.Photos, plugin.CommitPhoto{Data: p, OnPortfolio: onPortfolio(p)})
	}
	got, err := bakeCommit(view)
	if err != nil {
		return commitResult{}, err
	}
	tree := map[string]string{}
	for p, f := range d.staged {
		tree[p] = f.Content
	}
	for folder, entries := range got.Save {
		for id, entry := range entries {
			b, _ := json.Marshal(entry)
			tree[dataRoot+"/"+folder+"/"+id+".json"] = string(jsonfmt.File(b))
		}
	}
	for file, v := range got.Baked {
		b, _ := json.Marshal(v)
		tree[dataRoot+"/"+file] = string(jsonfmt.File(b))
	}
	c.repo.committed = tree
	counts := maps.Clone(got.Counts)
	counts["trips"] = len(d.folderFiles(TripsFolder))
	counts["triplines"] = len(d.folderFiles(LinesFolder))
	return commitResult{Counts: counts}, nil
}

// onPortfolio is whether a test photo goes on the portfolio: it has a title
// and isn't casual.
func onPortfolio(data json.RawMessage) bool {
	var photo struct {
		Title string `json:"title"`
	}
	return json.Unmarshal(data, &photo) == nil && photo.Title != "" && !isCasual(data)
}

// staged is the content of the change waiting for Commit at file.
func staged(t *testing.T, c *testClient, file string) string {
	t.Helper()
	f, ok := c.repo.data.staged[file]
	if !ok {
		t.Fatalf("%s isn't waiting for Commit", file)
	}
	return f.Content
}

// stagedContent is the change waiting for Commit at file, and whether there
// is one.
func stagedContent(_ *testing.T, c *testClient, file string) (stagedFile, bool) {
	f, ok := c.repo.data.staged[file]
	return f, ok
}

// wantStatus fails the test unless err is a failure answered with status.
func wantStatus(t *testing.T, what string, err error, status int) {
	t.Helper()
	var perr *PublishError
	if !errors.As(err, &perr) || perr.Status != status {
		t.Errorf("%s error = %v, want %d", what, err, status)
	}
}
