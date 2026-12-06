package plugin

import (
	"context"
	"fmt"
	"net/http"
	"slices"
	"time"
)

// Failf is a failure the page shows, with status and the message format
// makes, answered as {"message": …}.
func Failf(status int, format string, args ...any) error {
	message := fmt.Sprintf(format, args...)
	return &Failure{Status: status, Message: message, Body: map[string]string{"message": message}}
}

// Step reads a T from the request's body, up to limit bytes (none when limit
// is 0, for a step without a body), runs run with a context that ends after
// timeout, and answers its result, or failure when it fails without a
// message for the page, as the LLM tools' steps (Bulk tagging, Genre
// Suggestions) do.
func Step[T any](w http.ResponseWriter, r *http.Request, limit int64, timeout time.Duration, failure string, run func(ctx context.Context, req T) (any, error)) {
	var req T
	if limit > 0 && !ReadJSON(w, r, &req, limit) {
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), timeout)
	defer cancel()
	result, err := run(ctx, req)
	WriteResult(w, result, err, failure)
}

// PickedFiles is the readable photo files in scan at paths, the photos a
// pick picked for an LLM prompt, in that order, at least one of them.
func PickedFiles(scan PhotoScan, paths []string) ([]PhotoFile, error) {
	if len(paths) == 0 {
		return nil, Failf(http.StatusBadRequest, "Pick at least 1 photo.")
	}
	out := make([]PhotoFile, 0, len(paths))
	for _, p := range paths {
		i := slices.IndexFunc(scan.Files, func(f PhotoFile) bool { return f.Path == p })
		if i < 0 {
			return nil, Failf(http.StatusNotFound, "%s isn't a photo file on %s. Pick the photos again.", p, scan.Branch)
		}
		if f := scan.Files[i]; f.Error != "" {
			return nil, Failf(http.StatusConflict, "%s couldn't be read (%s).", p, f.Error)
		}
		out = append(out, scan.Files[i])
	}
	return out, nil
}

// AnsweredFiles is picked followed by every other readable photo file in
// scan that names (the photos an LLM's answer lists) calls by its name, each
// once, so an answer written for another batch of photos still applies to
// the photos it names. unknown is the names that aren't any photo file's,
// each once, as the answer wrote them.
func AnsweredFiles(scan PhotoScan, picked []PhotoFile, names []string) (all []PhotoFile, unknown []string) {
	all = slices.Clone(picked)
	unknown = []string{}
	for _, name := range names {
		if MatchName(name) == "" || slices.ContainsFunc(all, func(f PhotoFile) bool { return SameName(name, f.Name) }) {
			continue
		}
		i := slices.IndexFunc(scan.Files, func(f PhotoFile) bool { return f.Error == "" && SameName(name, f.Name) })
		switch {
		case i >= 0:
			all = append(all, scan.Files[i])
		case !slices.Contains(unknown, name):
			unknown = append(unknown, name)
		}
	}
	return all, unknown
}

// PickedPhotoOf is f as a pick answers it, with nothing in Related.
func PickedPhotoOf(f PhotoFile) PickedPhoto {
	return PickedPhoto{Path: f.Path, FileURL: f.FileURL, Name: f.Name, Data: f.Data, Related: []string{}}
}
