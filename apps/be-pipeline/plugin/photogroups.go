package plugin

import (
	"context"
	"encoding/json"
)

// PhotoGroups reads the photo files and saves a plugin's groups that list
// their photos (a DataKind with ListsPhotos, such as the Tags plugin's tags),
// with the GitHub settings from Settings: the photos to pick from, and one
// save that makes, edits and deletes group files and moves photos between
// them.
//
// > Frontend analogy: it's a small client for a normalized store. Scan reads
// every photo with its groups already joined in, and Save sends one batched
// update, so the host keeps the join (each group's "photos") right.
type PhotoGroups interface {
	// Scan is every photo file as the next Commit will have them, readable
	// or not, and the photo data pull request they'd be committed to. It
	// changes nothing.
	Scan(ctx context.Context) (PhotoScan, error)
	// Pick picks photos that are in none of the groups kept in folder, a
	// kind whose files list their photos or "albums", for an LLM prompt, as
	// Bulk tagging does: the first by path and the ones most like it (for
	// albums, sharing its tags above all), or with opts.Any the first ones
	// by path. A pick with nothing left to pick has no Photos. It changes
	// nothing.
	Pick(ctx context.Context, folder string, opts PickOptions) (Pick, error)
	// Save makes every change in save as one change waiting for Commit, or
	// none of them: a *Failure says why, such as a new file that's there
	// already or a photo that can't be read. A save that changes nothing
	// saves nothing and answers no Changes.
	Save(ctx context.Context, save GroupSave) (GroupsSaved, error)
}

// PullRequest is the photo data pull request.
type PullRequest struct {
	Number int    `json:"number"`
	URL    string `json:"url"`
}

// PhotoFile is one photo file as PhotoGroups.Scan reads it.
type PhotoFile struct {
	// Path is the file's path in the repository, which a save names it by.
	Path string
	// FileURL is its page on GitHub, or "" for one only in the changes
	// waiting for Commit.
	FileURL string
	// Name is its file name without ".json", which prompts call the photo by.
	Name string
	// Data is the file as the pages get it, with the IDs of the groups that
	// list it under each such kind's folder, such as "tags"; nil when it
	// couldn't be read.
	Data json.RawMessage
	// Error says why it couldn't be read, or "".
	Error string
}

// PhotoScan is every photo file, as PhotoGroups.Scan answers.
type PhotoScan struct {
	// Branch is where the next Commit commits.
	Branch string
	// PullRequest is the open photo data pull request, or nil.
	PullRequest *PullRequest
	Files       []PhotoFile
}

// PickOptions is what a pick of photos for an LLM prompt asks for.
type PickOptions struct {
	// Skip is the paths of the photos already shown, to leave out.
	Skip []string `json:"skip"`
	// Count is how many photos to pick, 1 to 50; 0 picks 5. All overrides
	// it.
	Count int `json:"count"`
	// All picks every photo left (after Skip), with no limit: all of them
	// with Any, or else the first one and every photo that shares something
	// with it.
	All bool `json:"all"`
	// Any picks the first photos by path, whether or not they go together,
	// instead of one photo and the ones most like it.
	Any bool `json:"any"`
}

// PickedPhoto is one photo a pick picked: its file, its JSON for the prompt
// to read what's known of it, and why it goes with the first one.
type PickedPhoto struct {
	Path    string `json:"path"`
	FileURL string `json:"fileUrl,omitempty"`
	// Name is the file's name without ".json", which the prompt and the
	// pasted answer call the photo by.
	Name string          `json:"name"`
	Data json.RawMessage `json:"data"`
	// Related says what it shares with the first photo, such as
	// "same city: Kyoto"; empty for the first photo itself.
	Related []string `json:"related"`
}

// Pick is the photos PhotoGroups.Pick picked.
type Pick struct {
	Branch      string
	PullRequest *PullRequest
	// PhotoFiles is how many photo files there are.
	PhotoFiles int
	// Without is how many readable photo files are in none of the groups.
	Without int
	Photos  []PickedPhoto
}

// MemberEdit is the groups of one photo file to add it to, or with Replace
// the only groups of the kind it's in.
type MemberEdit struct {
	Path    string
	IDs     []string
	Replace bool
}

// GroupSave is one save of a plugin's groups that list their photos.
type GroupSave struct {
	// Folder is the kind's folder: one of the plugin's own DataKinds with
	// ListsPhotos.
	Folder string
	// New is the files to make, by ID, each written as indented JSON; it
	// fails when one is there already. The host fills in their "photos".
	New map[string]any
	// Edit sets top-level keys of existing files, by ID and then key, to
	// each JSON value, leaving the rest of each file as it was.
	Edit map[string]map[string]json.RawMessage
	// Delete is the IDs of the files to delete.
	Delete []string
	// Members is the photos to add to groups, or move between them; every
	// ID must be one of the kind's files after the save.
	Members []MemberEdit
	// PhotoFields sets top-level keys of photo files, by path and then key,
	// to each JSON value, such as a photo's "notes".
	PhotoFields map[string]map[string]json.RawMessage
}

// Change is one data file a save changed: its data before and after. After
// is null when the save removed it.
type Change struct {
	Path   string          `json:"path"`
	Before json.RawMessage `json:"before"`
	After  json.RawMessage `json:"after"`
}

// Saved says where a save went: into the changes waiting for Commit, which
// the next Commit commits to Branch. It answers as the host's saves do.
type Saved struct {
	// Branch is the photo data pull request's branch, or "" when none is open
	// and Commit will start one.
	Branch            string `json:"branch"`
	PullRequestURL    string `json:"pullRequestUrl,omitempty"`
	PullRequestNumber int    `json:"pullRequestNumber,omitempty"`
	// Changes are the files the save changed, before and after, so the app
	// can show them before they're committed.
	Changes []Change `json:"changes"`
}

// GroupsSaved is what PhotoGroups.Save saved.
type GroupsSaved struct {
	Saved
	// Files is how many of the kind's files changed, and Photos how many
	// photo files changed groups or fields.
	Files, Photos int
}
