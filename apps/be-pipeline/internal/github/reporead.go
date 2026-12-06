package github

import (
	"context"
	"net/http"
	"strings"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
)

// repoSettings is gh's repository as owner and name, or the failure that
// says what to fix in Settings: a repository not written as owner/name, or
// no token.
func repoSettings(gh settings.GitHub) (owner, name string, perr *PublishError) {
	owner, name, ok := splitRepo(gh.Repo)
	if !ok {
		return "", "", publishErr(http.StatusBadRequest, "Enter the repository in Settings as owner/name.")
	}
	if gh.Token == "" {
		return "", "", publishErr(http.StatusBadRequest, "Set a GitHub token in Settings first.")
	}
	return owner, name, nil
}

// RepoBranch is gh's repository as owner/name and its base branch: the one
// gh names, or the repository's default branch when it names none, as the
// Changelog plugin reads it. It only reads.
func (c *Client) RepoBranch(ctx context.Context, gh settings.GitHub) (repo, branch string, err error) {
	owner, name, perr := repoSettings(gh)
	if perr != nil {
		return "", "", perr
	}
	if branch := strings.TrimSpace(gh.Branch); branch != "" {
		return owner + "/" + name, branch, nil
	}
	info, msg := c.getRepo(ctx, owner, name, gh.Token)
	if msg != "" {
		return "", "", publishErr(http.StatusBadGateway, "%s", msg)
	}
	return owner + "/" + name, info.DefaultBranch, nil
}

// ReadRepo reads path, under gh's repository's API URL (such as
// "/commits?sha=main"), into out, and answers GitHub's response headers,
// such as its Link to a next page. doing says what it read, for a failure's
// message. It only reads.
func (c *Client) ReadRepo(ctx context.Context, gh settings.GitHub, path, doing string, out any) (http.Header, error) {
	owner, name, perr := repoSettings(gh)
	if perr != nil {
		return nil, perr
	}
	res, err := c.do(ctx, http.MethodGet, repoPath(owner, name)+path, gh.Token, nil, out)
	if perr := readCheck(res, err, doing); perr != nil {
		return nil, perr
	}
	return res.Header, nil
}
