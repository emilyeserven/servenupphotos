package trips

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"regexp"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// PublishError is a failure a save or check answers with, with its own
// status, as the host's saves answer theirs.
type PublishError = plugin.Failure

// publishErr is a failure with status and the message format and a give,
// answered as {"message": …}.
func publishErr(status int, format string, a ...any) *PublishError {
	msg := fmt.Sprintf(format, a...)
	return &plugin.Failure{Status: status, Message: msg, Body: map[string]string{"message": msg}}
}

// maxEntryTextLength is the most characters a name or label in a Trip, a
// trip line or a story can have, as in the host's own files.
const maxEntryTextLength = 200

// entryID is a Trip's ID: lowercase letters and numbers, with single dashes
// between words, which is also its file name.
var entryID = regexp.MustCompile(`^[a-z0-9]+(-[a-z0-9]+)*$`)

// validEntryID fails unless id is a file ID for a kind called kind.
func validEntryID(kind, id string) *PublishError {
	if len(id) > 80 || !entryID.MatchString(id) {
		return publishErr(http.StatusBadRequest,
			"Use a %s ID of up to 80 lowercase letters and numbers, with single dashes between words.", kind)
	}
	return nil
}

// Entry is one readable file of a kind: its ID, which is its file name, and
// its JSON.
type Entry struct {
	ID   string
	Data json.RawMessage
}

// photoFile is one photo file, and whether it goes in ALLPHOTOS.json.
type photoFile struct {
	Data        json.RawMessage
	OnPortfolio bool
}

// snapshot is the photo data as the next Commit will have it, as a save or
// Commit reads it: the photo files and the files of each kind it reads.
type snapshot struct {
	photos []photoFile
	files  func(folder string) []Entry
}

// entries is the readable files of the kind kept in folder.
func (w *snapshot) entries(folder string) []Entry {
	return w.files(folder)
}

// readSnapshot reads the photo data through data, as the next Commit will
// have it: the photos, the places and the plugin's own files. Its photos all
// count as on the portfolio, since only Commit knows which are
// (commitSnapshot).
func readSnapshot(ctx context.Context, data plugin.Data) (*snapshot, error) {
	photos, err := data.Photos(ctx)
	if err != nil {
		return nil, err
	}
	w := &snapshot{photos: make([]photoFile, len(photos))}
	for i, p := range photos {
		w.photos[i] = photoFile{Data: p, OnPortfolio: true}
	}
	read := map[string][]Entry{}
	for _, folder := range []string{placesFolder, TripsFolder, LinesFolder} {
		files, err := data.List(ctx, folder)
		if err != nil {
			return nil, err
		}
		read[folder] = entriesOf(files)
	}
	w.files = func(folder string) []Entry { return read[folder] }
	return w, nil
}

// commitSnapshot is the photo data a Commit is made from.
func commitSnapshot(view plugin.CommitView) *snapshot {
	w := &snapshot{photos: make([]photoFile, len(view.Photos))}
	for i, p := range view.Photos {
		w.photos[i] = photoFile{Data: p.Data, OnPortfolio: p.OnPortfolio}
	}
	w.files = func(folder string) []Entry {
		var out []Entry
		for _, e := range view.Files(folder) {
			out = append(out, Entry{ID: e.ID, Data: e.Data})
		}
		return out
	}
	return w
}

// entriesOf is files as Entries, each named by its "id".
func entriesOf(files []json.RawMessage) []Entry {
	out := make([]Entry, 0, len(files))
	for _, f := range files {
		var named struct {
			ID string `json:"id"`
		}
		_ = json.Unmarshal(f, &named)
		out = append(out, Entry{ID: named.ID, Data: f})
	}
	return out
}

// isCasual reports a photo file's JSON marked as a casual photo of a place
// visited ("casual": true), such as a plate of food at a restaurant. It shows
// only on its day's Trip page (see TripPagesFile), so it's left out of the
// trip lines whatever its title.
func isCasual(data json.RawMessage) bool {
	var photo struct {
		Casual any `json:"casual"`
	}
	return json.Unmarshal(data, &photo) == nil && photo.Casual == true
}
