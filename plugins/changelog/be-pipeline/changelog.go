package changelog

import (
	"context"
	"net/http"
	"net/url"
	"regexp"
	"strconv"
	"strings"
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// pageSize is how many commits one page of the Changelog reads from GitHub,
// the most GitHub's list commits endpoint gives at once.
const pageSize = 100

// timeout is how long one page may take, as the host's GitHub reads have.
const timeout = 30 * time.Second

// Entry is one change on the base branch, for the Changelog page: usually a
// squash-merged pull request, or a commit pushed straight to it.
type Entry struct {
	// SHA is the commit's full ID.
	SHA string `json:"sha"`
	// Title is the first line of the commit message, without the pull
	// request number GitHub adds to a squash merge, such as " (#434)".
	Title string `json:"title"`
	// PullRequest is the number of the pull request the commit merged, or 0
	// when the commit doesn't name one.
	PullRequest int `json:"pullRequest,omitempty"`
	// PullRequestURL is the pull request's page on GitHub, when there is one.
	PullRequestURL string `json:"pullRequestUrl,omitempty"`
	// CommitURL is the commit's page on GitHub.
	CommitURL string `json:"commitUrl"`
	// Author is the GitHub login of who wrote the change, or the name in the
	// commit when it isn't linked to a GitHub account.
	Author string `json:"author"`
	// Date is when the change landed on the branch, as RFC 3339.
	Date string `json:"date"`
	// PhotoData is true for a merged photo data pull request ("Add photo
	// data"), which changes the portfolio's photos rather than the code.
	PhotoData bool `json:"photoData"`
}

// Page is one page of the changes on the base branch, newest first.
type Page struct {
	// Repo is the repository as owner/name.
	Repo string `json:"repo"`
	// Branch is the base branch the changes are on.
	Branch string `json:"branch"`
	// Entries are the page's changes, newest first, without merge commits.
	Entries []Entry `json:"entries"`
	// NextPage is the page with older changes, or 0 when this is the last.
	NextPage int `json:"nextPage"`
}

// listedCommit is the part of one item of GET /repos/{owner}/{repo}/commits
// the Changelog uses.
type listedCommit struct {
	SHA     string `json:"sha"`
	HTMLURL string `json:"html_url"`
	Commit  struct {
		Message string `json:"message"`
		Author  struct {
			Name string `json:"name"`
		} `json:"author"`
		Committer struct {
			Date string `json:"date"`
		} `json:"committer"`
	} `json:"commit"`
	Author *struct {
		Login string `json:"login"`
	} `json:"author"`
	Parents []struct {
		SHA string `json:"sha"`
	} `json:"parents"`
}

// pullRequestSuffix is the " (#123)" GitHub puts at the end of a squash
// merge's title.
var pullRequestSuffix = regexp.MustCompile(`\s*\(#(\d+)\)$`)

// mergeTitle matches the titles git and GitHub give merge commits, such as
// "Merge branch 'main' into feature", which say nothing about the change.
var mergeTitle = regexp.MustCompile(`^Merge (branch|remote-tracking branch|pull request) `)

// handleChangelog answers one page of the Changelog: the commits on the base
// branch of the GitHub repository from Settings, newest first, without merge
// commits. The page is the "page" query parameter, from 1.
func handleChangelog(gh plugin.GitHub) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		ctx, cancel := context.WithTimeout(r.Context(), timeout)
		defer cancel()
		page, err := strconv.Atoi(r.URL.Query().Get("page"))
		if err != nil || page < 1 {
			page = 1
		}
		log, err := read(ctx, gh, page)
		plugin.WriteResult(w, log, err, "Couldn't read the Changelog.")
	}
}

// read reads one page (from 1) of the commits on the base branch of the
// repository from Settings, newest first, leaving out merge commits.
func read(ctx context.Context, gh plugin.GitHub, page int) (Page, error) {
	repo, err := gh.Repo(ctx)
	if err != nil {
		return Page{}, err
	}
	q := url.Values{"sha": {repo.Branch}, "per_page": {strconv.Itoa(pageSize)}, "page": {strconv.Itoa(page)}}
	var listed []listedCommit
	header, err := gh.Get(ctx, "/commits?"+q.Encode(), "reading the branch's commits", &listed)
	if err != nil {
		return Page{}, err
	}
	log := Page{Repo: repo.Name, Branch: repo.Branch, Entries: entries(repo, listed)}
	if strings.Contains(header.Get("Link"), `rel="next"`) {
		log.NextPage = page + 1
	}
	return log, nil
}

// entries turns the listed commits of repo into Changelog entries, in the
// same order, leaving out merge commits.
func entries(repo plugin.Repo, listed []listedCommit) []Entry {
	out := []Entry{}
	for _, lc := range listed {
		title, _, _ := strings.Cut(strings.TrimSpace(lc.Commit.Message), "\n")
		if len(lc.Parents) > 1 || mergeTitle.MatchString(title) {
			continue
		}
		out = append(out, entry(repo, lc, strings.TrimSpace(title)))
	}
	return out
}

// entry is lc, a commit of repo titled title, as a Changelog entry.
func entry(repo plugin.Repo, lc listedCommit, title string) Entry {
	e := Entry{
		SHA: lc.SHA, Title: title, CommitURL: lc.HTMLURL, Author: lc.Commit.Author.Name, Date: lc.Commit.Committer.Date,
	}
	if lc.Author != nil && lc.Author.Login != "" {
		e.Author = lc.Author.Login
	}
	if m := pullRequestSuffix.FindStringSubmatch(title); m != nil {
		e.Title = strings.TrimSpace(title[:len(title)-len(m[0])])
		e.PullRequest, _ = strconv.Atoi(m[1])
		e.PullRequestURL = "https://github.com/" + repo.Name + "/pull/" + m[1]
	}
	e.PhotoData = e.Title == repo.PhotoDataTitle
	return e
}
