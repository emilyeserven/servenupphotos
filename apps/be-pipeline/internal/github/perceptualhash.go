package github

import (
	"context"
	"encoding/json"
	"net/http"
	"path"
	"strings"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// PerceptualHashField is where a photo file keeps its perceptual hash (see
// package phash and plugin.ParsePerceptualHash), as 16 hex digits, read from its Small version. The Compare
// plugin finds near duplicates by it.
const PerceptualHashField = "perceptualHash"

// HashReader returns the perceptual hash of the image at smallURL, a photo's
// Small version in R2, or a message fit to show saying why it couldn't.
type HashReader func(ctx context.Context, smallURL string) (string, string)

// hashPhoto is a photo file that can be given a perceptual hash.
type hashPhoto struct {
	path    string
	content []byte
	// hashed is true when it has a perceptual hash already.
	hashed bool
}

// hashFields is the part of a photo file hashPhoto reads.
type hashFields struct {
	PerceptualHash *string `json:"perceptualHash"`
	Images         struct {
		Full  *string `json:"full"`
		Small *string `json:"small"`
	} `json:"images"`
}

func readHashFields(content []byte) (hashFields, bool) {
	var f hashFields
	return f, json.Unmarshal(content, &f) == nil
}

func trimmed(s *string) string {
	if s == nil {
		return ""
	}
	return strings.TrimSpace(*s)
}

// hashPhotos is every photo file in folder in w that can be read, in path
// order, leaving out photos a plugin keeps off the portfolio (see
// hiddenPhotos), such as ones that lost in a compare group, since their
// images may be gone.
func (w *workspace) hashPhotos(folder string) []hashPhoto {
	var out []hashPhoto
	for _, p := range w.paths(folder, AllPhotosFile) {
		if skippedDataFiles[strings.ToLower(path.Base(p))] || w.readErr(p) != "" {
			continue
		}
		content, _ := w.file(p)
		f, ok := readHashFields(content)
		if !ok || w.hidden(content) {
			continue
		}
		_, hashed := plugin.ParsePerceptualHash(trimmed(f.PerceptualHash))
		out = append(out, hashPhoto{path: p, content: content, hashed: hashed})
	}
	return out
}

// PerceptualHashesResult is what giving photos perceptual hashes saved, in
// the pending changes.
type PerceptualHashesResult struct {
	pendingSave
	// Photos is how many photo files were looked through.
	Photos int `json:"photos"`
	// Hashed is how many got a perceptual hash, and HashFailed how many
	// couldn't, such as one without a Small version in R2.
	Hashed     int `json:"hashed"`
	HashFailed int `json:"hashFailed"`
}

// FillPerceptualHashes gives every photo file without a perceptual hash one,
// read by read from its Small version, as changes waiting for Commit, so the
// Compare plugin's Find near duplicates can compare every photo. Photos a
// plugin keeps off the portfolio are left out.
func (c *Client) FillPerceptualHashes(ctx context.Context, gh settings.GitHub, read HashReader) (PerceptualHashesResult, error) {
	folder, perr := photoFolder(gh.Folder)
	if perr != nil {
		return PerceptualHashesResult{}, perr
	}
	reportProgress(ctx, ProgressGitHub, 0, 0)
	w, perr := c.workspace(ctx, gh)
	if perr != nil {
		return PerceptualHashesResult{}, perr
	}
	photos := w.hashPhotos(folder)
	result := PerceptualHashesResult{Photos: len(photos)}
	changed, perr := readHashes(ctx, photos, read, &result)
	if perr != nil {
		return PerceptualHashesResult{}, perr
	}
	if result.pendingSave, perr = c.saveFiles(w, changed); perr != nil {
		return PerceptualHashesResult{}, perr
	}
	return result, nil
}

// readHashes reads the hash of each of photos without one, a few at a time,
// and returns the changes saving them.
func readHashes(ctx context.Context, photos []hashPhoto, read HashReader, result *PerceptualHashesResult) ([]ScanChange, *PublishError) {
	hashes := make([]string, len(photos))
	var reads []func()
	for i := range photos {
		if photos[i].hashed {
			continue
		}
		small := smallURL(photos[i].content)
		reads = append(reads, func() {
			if small != "" {
				hashes[i], _ = read(ctx, small)
			}
		})
	}
	readOriginals(ctx, reads)
	return applyHashes(photos, hashes, result)
}

// applyHashes is the changes setting each hash read on its photo.
func applyHashes(photos []hashPhoto, hashes []string, result *PerceptualHashesResult) ([]ScanChange, *PublishError) {
	var changes []ScanChange
	for i, h := range hashes {
		if photos[i].hashed {
			continue
		}
		if _, ok := plugin.ParsePerceptualHash(h); !ok {
			result.HashFailed++
			continue
		}
		value, _ := json.Marshal(h)
		after, err := setField(photos[i].content, PerceptualHashField, value)
		if err != nil {
			return nil, publishErr(http.StatusConflict, "%s couldn't be changed: %v.", photos[i].path, err)
		}
		changes = append(changes, ScanChange{Path: photos[i].path, Before: photos[i].content, After: after})
		result.Hashed++
	}
	return changes, nil
}

// smallURL is the photo file's Small version: its images.small, or else the
// one named after images.full as uploads name it, or "" without either.
func smallURL(content []byte) string {
	f, _ := readHashFields(content)
	if small := trimmed(f.Images.Small); small != "" {
		return small
	}
	full := trimmed(f.Images.Full)
	if full == "" {
		return ""
	}
	return strings.TrimSuffix(full, path.Ext(full)) + "-small.webp"
}
