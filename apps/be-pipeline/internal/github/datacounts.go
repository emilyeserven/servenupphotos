package github

import (
	"bytes"
	"context"
	"encoding/json"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
)

// DataCounts is how much photo data there is in some folders and photo
// fields, as the next Commit will have it, for the Plugins settings page to
// say which plugins have data and which have none.
type DataCounts struct {
	// Files is how many readable files each folder asked for has, such as
	// "trips": 4; a folder that isn't a kind of photo data counts 0.
	Files map[string]int
	// Photos is how many photo files have a value under each field asked
	// for, such as "spotlightZones": 2. An empty list, an empty object, "",
	// false, 0 and null don't count as a value.
	Photos map[string]int
}

// DataCounts counts the readable files in each of folders and the photo
// files with a value under each of fields, as the next Commit will have them
// (the pull request's files with the changes waiting for Commit over them).
// It changes nothing.
func (c *Client) DataCounts(ctx context.Context, gh settings.GitHub, folders, fields []string) (DataCounts, error) {
	out := DataCounts{Files: map[string]int{}, Photos: map[string]int{}}
	for _, folder := range folders {
		kind, ok := KindIn(folder)
		if !ok {
			out.Files[folder] = 0
			continue
		}
		entries, err := c.EntriesOf(ctx, gh, kind)
		if err != nil {
			return DataCounts{}, err
		}
		out.Files[folder] = len(entries)
	}
	if len(fields) == 0 {
		return out, nil
	}
	photos, err := c.PhotoFiles(ctx, gh)
	if err != nil {
		return DataCounts{}, err
	}
	out.Photos = photosWith(photos, fields)
	return out, nil
}

// photosWith is how many of photos have a value under each of fields.
func photosWith(photos []json.RawMessage, fields []string) map[string]int {
	out := map[string]int{}
	for _, field := range fields {
		out[field] = 0
	}
	for _, photo := range photos {
		var keys map[string]json.RawMessage
		if json.Unmarshal(photo, &keys) != nil {
			continue
		}
		for _, field := range fields {
			if hasValue(keys[field]) {
				out[field]++
			}
		}
	}
	return out
}

// emptyValues are the JSON values that don't count as a photo having a
// field's value.
var emptyValues = [][]byte{[]byte("null"), []byte("[]"), []byte("{}"), []byte(`""`), []byte("false"), []byte("0")}

// hasValue reports whether raw, a photo file's value for one field, is
// anything but missing or empty.
func hasValue(raw json.RawMessage) bool {
	var compact bytes.Buffer
	if len(raw) == 0 || json.Compact(&compact, raw) != nil {
		return false
	}
	for _, empty := range emptyValues {
		if bytes.Equal(compact.Bytes(), empty) {
			return false
		}
	}
	return true
}
