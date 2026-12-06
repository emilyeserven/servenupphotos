package tags

import (
	"context"
	"net/http"
)

// TagLibraryTag is one tag as the Tag library exports it.
type TagLibraryTag struct {
	Tag         string `json:"tag"`
	Description string `json:"description"`
	// Parent is the tag it's under, or "" at the top level.
	Parent string `json:"parent"`
	// Photos is how many photo files list it.
	Photos int `json:"photos"`
}

// TagLibraryPhotoInfo is one photo as the Tag library exports it: what's
// known of it that helps pick its tags.
type TagLibraryPhotoInfo struct {
	// Photo is its file name without .json.
	Photo string `json:"photo"`
	// Path is its file's path in the repository, which a save names it by.
	// The prompt leaves it out.
	Path string `json:"path"`
	// ID is its photo ID, or nil when it has none yet. The prompt leaves it
	// out.
	ID      *int     `json:"id"`
	Title   string   `json:"title"`
	City    string   `json:"city"`
	Country string   `json:"country"`
	Places  []string `json:"places"`
	Genres  []string `json:"genres"`
	Albums  []string `json:"albums"`
	Tags    []string `json:"tags"`
	// Notes is the photographer-only notes, "" when it has none.
	Notes string `json:"notes"`
}

// TagLibraryExport is every tag and every readable photo with its tags, as
// the next Commit will have them, for the Tag library prompt.
type TagLibraryExport struct {
	Tags   []TagLibraryTag       `json:"tags"`
	Photos []TagLibraryPhotoInfo `json:"photos"`
	// Unreadable is the photo files that couldn't be read, which the export
	// leaves out.
	Unreadable []string `json:"unreadable"`
	// MinPhotos is the fewest photos a tag should have.
	MinPhotos int `json:"minPhotos"`
}

// handleExportLibrary reads every tag and photo with its tags, for the Tag
// library prompt, without saving anything.
func (s *server) handleExportLibrary(w http.ResponseWriter, r *http.Request) {
	step(w, r, maxBody, "Couldn't read the tags and photos.", func(ctx context.Context, _ struct{}) (any, error) {
		l, err := s.librarian(ctx)
		if err != nil {
			return nil, err
		}
		return l.export(), nil
	})
}

// export is every tag and photo file, for the Tag library's prompt.
func (l *tagLibrarian) export() TagLibraryExport {
	out := TagLibraryExport{Tags: []TagLibraryTag{}, Photos: []TagLibraryPhotoInfo{}, Unreadable: []string{}, MinPhotos: minTagPhotos}
	counts := l.tagCounts()
	for _, id := range l.sortedIDs() {
		t := l.tags[id]
		out.Tags = append(out.Tags, TagLibraryTag{Tag: t.ID, Description: t.Description, Parent: t.Parent, Photos: counts[t.ID]})
	}
	for _, f := range l.scan.Files {
		if f.Error != "" {
			out.Unreadable = append(out.Unreadable, f.Path)
			continue
		}
		out.Photos = append(out.Photos, libraryPhotoInfo(l.current[f.Path]))
	}
	return out
}

// libraryPhotoInfo is p, a readable photo file, as the export lists it.
func libraryPhotoInfo(p photo) TagLibraryPhotoInfo {
	return TagLibraryPhotoInfo{
		Photo: p.Name, Path: p.Path, ID: p.id, Title: p.title, City: p.city, Country: p.country,
		Places: orEmpty(p.places), Genres: orEmpty(p.genres), Albums: orEmpty(p.albums), Tags: orEmpty(p.tags),
		Notes: p.notes,
	}
}
