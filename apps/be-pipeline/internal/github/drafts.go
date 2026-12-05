package github

import (
	"encoding/json"
	"strings"
)

// isDraft reports a photo file's JSON without a title (none, null, not text,
// or only spaces), or set aside as Undecided ("undecided": true), whatever its
// title. Unless Settings say otherwise, a draft keeps its own file but is left
// out of AllPhotosFile, so the portfolio doesn't show it until it gets a title
// and isn't Undecided.
func isDraft(data json.RawMessage) bool {
	var photo struct {
		Title     any `json:"title"`
		Undecided any `json:"undecided"`
	}
	if json.Unmarshal(data, &photo) != nil {
		return false
	}
	title, ok := photo.Title.(string)
	return photo.Undecided == true || !ok || strings.TrimSpace(title) == ""
}

// leftOut reports whether a file of kind with data is left out of its
// combined list: a photo draft, unless w includes untitled photos.
func (w *workspace) leftOut(kind combinedKind, data json.RawMessage) bool {
	return kind.name == "photos" && !w.onPortfolio(data)
}

// onPortfolio reports whether the photo file with data goes in AllPhotosFile:
// no plugin's file hides it (see hiddenPhotos), it isn't casual (see
// isCasual), and it isn't a draft or w includes untitled photos.
func (w *workspace) onPortfolio(data json.RawMessage) bool {
	return !w.hidden(data) && !isCasual(data) && (w.includeUntitled || !isDraft(data))
}

// hidden reports whether a plugin's file keeps the photo file with data off
// the portfolio (see hiddenPhotos).
func (w *workspace) hidden(data json.RawMessage) bool {
	id, ok := photoID(data)
	return ok && w.hiddenPhotos()[id]
}

// hiddenPhotos is the IDs of the photos that plugins' files keep off the
// portfolio (plugin.DataKind's HidesPhoto), such as photos that lost in a
// compare group, read once per workspace. Every plugin's files count, on or
// off, since switching a plugin off leaves its files as they are.
func (w *workspace) hiddenPhotos() map[int]bool {
	if w.hiddenIDs != nil {
		return w.hiddenIDs
	}
	hidden := map[int]bool{}
	for _, k := range pluginKinds() {
		if k.plugin.HidesPhoto == nil {
			continue
		}
		for _, e := range w.entries(PluginEntryKind(*k.plugin)) {
			if e.Error != "" {
				continue
			}
			for _, id := range k.plugin.HidesPhoto(e.Data) {
				hidden[id] = id > 0
			}
		}
	}
	w.hiddenIDs = hidden
	return hidden
}

// isCasual reports a photo file's JSON marked as a casual photo of a place
// visited ("casual": true), such as a plate of food at a restaurant. It shows
// only on its day's Trip page (see TripPagesFile), so it's always left out of
// AllPhotosFile and of the trip lines, whatever its title.
func isCasual(data json.RawMessage) bool {
	var photo struct {
		Casual any `json:"casual"`
	}
	return json.Unmarshal(data, &photo) == nil && photo.Casual == true
}

// baseDrafts reads the photo files in folder on the base branch, unchanged
// by the photo data waiting to be merged (inFlightPhotos has those), that are
// drafts (see isDraft) AllPhotosFile there has no entry for. Pages only check
// AllPhotosFile on the base branch, which doesn't list them.
func (w *workspace) baseDrafts(folder string) (AllPhotosSource, []InFlightFile) {
	source := AllPhotosSource{Label: "the drafts on " + w.t.base, Found: true}
	listed := map[string]bool{}
	var entries []json.RawMessage
	_ = json.Unmarshal(w.base.files[folder+"/"+AllPhotosFile].content, &entries)
	for _, e := range entries {
		listed[canonicalJSON(e)] = true
	}
	var files []InFlightFile
	for _, p := range w.basePaths(folder, AllPhotosFile) {
		f := w.base.files[p]
		if w.status(p) != "" || f.err != "" || !json.Valid(f.content) || !isDraft(f.content) || listed[canonicalJSON(f.content)] {
			continue
		}
		files = append(files, InFlightFile{Path: p, FileURL: blobURL(w.t, w.t.base, p), Data: json.RawMessage(f.content)})
	}
	return source, files
}
