package plugin

import "encoding/json"

// CommitView is the photo data as the Commit being made will have it, for a
// plugin's Commit: the photo files and each kind's files, the changes
// waiting for Commit included.
//
// > Frontend analogy: it's the props a build step gets, the way a Vite
// plugin's buildStart sees every source file before the bundle is written.
type CommitView struct {
	// Photos is every photo file that can be read.
	Photos []CommitPhoto
	// Files is the files of the kind kept in folder that can be read, such
	// as "places" or one of the plugin's own; none for a folder no kind
	// has.
	Files func(folder string) []CommitEntry
}

// CommitPhoto is one photo file, as a plugin's Commit sees it.
type CommitPhoto struct {
	// Data is the file's JSON, with its photo keys from their kinds' files, such
	// as its places (DataKind.PhotoKey).
	Data json.RawMessage
	// OnPortfolio is whether the photo goes in ALLPHOTOS.json: it isn't a
	// draft, a casual photo, or kept off the portfolio by a plugin's file.
	OnPortfolio bool
}

// CommitEntry is one file of a kind, as a plugin's Commit sees it.
type CommitEntry struct {
	// ID is its file name without ".json", such as "2026-09-23".
	ID string
	// Data is its JSON.
	Data json.RawMessage
}

// CommitResult is what a plugin's Commit adds to the Commit being made.
type CommitResult struct {
	// Save is the plugin's own files to write again before its kinds are
	// combined, by folder and then by ID, such as an automatic trip line
	// redrawn through its photos' new spots. Only files that changed belong
	// here; folder must be one of the plugin's own DataKinds.
	Save map[string]map[string]any
	// Baked is the files the plugin bakes for the portfolio, by folder and
	// name, such as "trips-lines/TRIPLINES.geo.json". Each name must be in
	// its kind's Baked. A file the same as the one committed is left as it
	// is.
	Baked map[string]any
	// Counts are numbers for Commit's answer, such as how many lines the
	// trip lines map has, by name.
	Counts map[string]int
}
