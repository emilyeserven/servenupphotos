package changelog

import (
	"context"
	"encoding/json"
	"net/http"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin/plugintest"
)

// fakeGitHub answers Repo with repo and every Get with commits, with a Link
// to a next page when next is true, recording each path it was asked for.
type fakeGitHub struct {
	repo    plugin.Repo
	commits []map[string]any
	next    bool
	seen    []string
	fail    error
}

func (f *fakeGitHub) Repo(context.Context) (plugin.Repo, error) { return f.repo, f.fail }

func (f *fakeGitHub) Get(_ context.Context, path, _ string, out any) (http.Header, error) {
	f.seen = append(f.seen, path)
	raw, _ := json.Marshal(f.commits)
	header := http.Header{}
	if f.next {
		header.Set("Link", `<https://api.github.com/repositories/1/commits?page=2>; rel="next"`)
	}
	return header, json.Unmarshal(raw, out)
}

// listed is a commit as GitHub lists it, with parents parent commits.
func listed(sha, message, login string, parents int) map[string]any {
	ps := make([]map[string]string, parents)
	for i := range ps {
		ps[i] = map[string]string{"sha": "p"}
	}
	c := map[string]any{
		"sha": sha, "html_url": "https://github.com/owner/repo/commit/" + sha, "parents": ps,
		"commit": map[string]any{
			"message":   message,
			"author":    map[string]string{"name": "Emily Serven"},
			"committer": map[string]string{"date": "2026-11-06T12:00:00Z"},
		},
	}
	if login != "" {
		c["author"] = map[string]string{"login": login}
	}
	return c
}

// get sends GET path to the plugin's routes with gh, and reads the answer as a Page.
func get(t *testing.T, gh plugin.GitHub, path string) (int, Page) {
	t.Helper()
	mux := plugintest.Routes(ID, func(r *plugin.Router) { routes(r, plugin.Services{GitHub: gh}) })
	rec := plugintest.Serve(t, mux, http.MethodGet, path, "")
	var page Page
	_ = json.Unmarshal(rec.Body.Bytes(), &page)
	return rec.Code, page
}

var mainRepo = plugin.Repo{Name: "owner/repo", Branch: "main", PhotoDataTitle: "Add photo data"}

func TestChangelogListsPullRequestsWithoutMerges(t *testing.T) {
	gh := &fakeGitHub{repo: mainRepo, next: true, commits: []map[string]any{
		listed("a1", "Show photo counts on the map (#434)\n\n* fix lint", "emilyeserven", 1),
		listed("b2", "Merge branch 'main' into feature", "emilyeserven", 1),
		listed("c3", "Merge pull request #12 from owner/feature", "", 2),
		listed("d4", "Add photo data (#419)", "emilyeserven", 1),
		listed("e5", "Initial commit", "", 0),
	}}

	code, log := get(t, gh, "/changelog?page=1")
	if code != http.StatusOK || log.Repo != "owner/repo" || log.Branch != "main" || log.NextPage != 2 {
		t.Fatalf("got %d, repo %q branch %q next %d", code, log.Repo, log.Branch, log.NextPage)
	}
	if len(log.Entries) != 3 {
		t.Fatalf("want 3 entries without the merges, got %+v", log.Entries)
	}
	want := Entry{
		SHA: "a1", Title: "Show photo counts on the map", PullRequest: 434,
		PullRequestURL: "https://github.com/owner/repo/pull/434", CommitURL: "https://github.com/owner/repo/commit/a1",
		Author: "emilyeserven", Date: "2026-11-06T12:00:00Z",
	}
	if log.Entries[0] != want {
		t.Fatalf("got %+v, want %+v", log.Entries[0], want)
	}
	if !log.Entries[1].PhotoData || log.Entries[1].PullRequest != 419 {
		t.Fatalf("want the photo data pull request marked, got %+v", log.Entries[1])
	}
	if e := log.Entries[2]; e.Author != "Emily Serven" || e.PullRequest != 0 || e.PhotoData {
		t.Fatalf("want a plain commit with the commit's author name, got %+v", e)
	}
	if gh.seen[0] != "/commits?page=1&per_page=100&sha=main" {
		t.Fatalf("listed commits with %q", gh.seen[0])
	}
}

func TestChangelogReadsThePageAskedForAndKnowsTheLast(t *testing.T) {
	gh := &fakeGitHub{repo: plugin.Repo{Name: "owner/repo", Branch: "live"}, commits: []map[string]any{}}

	code, log := get(t, gh, "/changelog?page=3")
	if code != http.StatusOK || log.NextPage != 0 || log.Entries == nil || len(log.Entries) != 0 {
		t.Fatalf("want an empty last page, got %d %+v", code, log)
	}
	if gh.seen[0] != "/commits?page=3&per_page=100&sha=live" {
		t.Fatalf("listed commits with %q", gh.seen[0])
	}
	if get(t, gh, "/changelog?page=nope"); gh.seen[1] != "/commits?page=1&per_page=100&sha=live" {
		t.Fatalf("want page 1 for a page that isn't a number, got %q", gh.seen[1])
	}
}

func TestChangelogAnswersTheHostsFailure(t *testing.T) {
	gh := &fakeGitHub{fail: &plugin.Failure{Status: http.StatusBadRequest, Message: "Set a GitHub token in Settings first.", Body: map[string]string{"message": "Set a GitHub token in Settings first."}}}

	if code, _ := get(t, gh, "/changelog"); code != http.StatusBadRequest || len(gh.seen) != 0 {
		t.Fatalf("want the 400 from Settings without reading commits, got %d after %v", code, gh.seen)
	}
}
