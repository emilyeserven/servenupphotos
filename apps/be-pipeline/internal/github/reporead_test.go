package github

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
)

// repoReadServer answers GitHub's repository endpoint and /commits with a
// Link to a next page, recording each request's path and query in seen.
func repoReadServer(t *testing.T, seen *[]string) *Client {
	t.Helper()
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		*seen = append(*seen, r.URL.Path+"?"+r.URL.RawQuery)
		switch r.URL.Path {
		case "/repos/owner/repo":
			_ = json.NewEncoder(w).Encode(map[string]string{"full_name": "owner/repo", "default_branch": "main"})
		case "/repos/owner/repo/commits":
			w.Header().Set("Link", `<https://api.github.com/repositories/1/commits?page=2>; rel="next"`)
			_ = json.NewEncoder(w).Encode([]map[string]string{{"sha": "a1"}})
		default:
			http.NotFound(w, r)
		}
	}))
	t.Cleanup(srv.Close)
	return &Client{BaseURL: srv.URL, Client: srv.Client()}
}

func TestRepoBranchIsTheDefaultBranchUnlessSettingsNameOne(t *testing.T) {
	var seen []string
	c := repoReadServer(t, &seen)

	repo, branch, err := c.RepoBranch(context.Background(), settings.GitHub{Repo: " owner/repo ", Token: token})
	if err != nil || repo != "owner/repo" || branch != "main" {
		t.Fatalf("got %q %q %v, want owner/repo main", repo, branch, err)
	}
	seen = nil
	_, branch, err = c.RepoBranch(context.Background(), settings.GitHub{Repo: "owner/repo", Branch: "live", Token: token})
	if err != nil || branch != "live" || len(seen) != 0 {
		t.Fatalf("got %q %v after %v, want live without asking GitHub", branch, err, seen)
	}
}

func TestReadRepoReadsUnderTheRepository(t *testing.T) {
	var seen []string
	c := repoReadServer(t, &seen)

	var out []struct {
		SHA string `json:"sha"`
	}
	header, err := c.ReadRepo(context.Background(), settings.GitHub{Repo: "owner/repo", Token: token}, "/commits?sha=main", "reading the commits", &out)
	if err != nil {
		t.Fatal(err)
	}
	if len(out) != 1 || out[0].SHA != "a1" || header.Get("Link") == "" {
		t.Fatalf("got %+v with header %v", out, header)
	}
	if seen[0] != "/repos/owner/repo/commits?sha=main" {
		t.Fatalf("read %q", seen[0])
	}

	_, err = c.ReadRepo(context.Background(), settings.GitHub{Repo: "owner/repo", Token: token}, "/missing", "reading", &out)
	var perr *PublishError
	if !errors.As(err, &perr) || perr.Status != http.StatusBadGateway {
		t.Fatalf("want a 502 PublishError for a missing path, got %v", err)
	}
}

func TestRepoReadsNeedSettings(t *testing.T) {
	c := &Client{BaseURL: "http://unused.invalid", Client: http.DefaultClient}
	for _, gh := range []settings.GitHub{{Repo: "nope", Token: token}, {Repo: "owner/repo"}} {
		_, _, err := c.RepoBranch(context.Background(), gh)
		var perr *PublishError
		if !errors.As(err, &perr) || perr.Status != http.StatusBadRequest {
			t.Fatalf("settings %+v: want a 400 PublishError, got %v", gh, err)
		}
		_, err = c.ReadRepo(context.Background(), gh, "/commits", "reading", nil)
		if !errors.As(err, &perr) || perr.Status != http.StatusBadRequest {
			t.Fatalf("settings %+v: want a 400 PublishError from ReadRepo, got %v", gh, err)
		}
	}
}
