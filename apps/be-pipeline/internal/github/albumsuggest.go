package github

import (
	"context"
	"net/http"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
)

// relateForAlbum is how alike other is to seed for an album: each shared tag
// counts most, then what relate counts.
func relateForAlbum(seed, other bulkPhoto) relation {
	var r relation
	for _, id := range shared(seed.tags, other.tags) {
		r.add(4, "same tag: "+id)
	}
	rest := relate(seed, other)
	r.score += rest.score
	r.reasons = append(r.reasons, rest.reasons...)
	return r
}

// AlbumSuggestionsPhoto is the albums to put one photo file in, by ID.
type AlbumSuggestionsPhoto struct {
	Path   string   `json:"path"`
	Albums []string `json:"albums"`
}

// AlbumSuggestions is what Album Suggestions saves, as the review left it: the
// new albums to make, and the albums to put each photo in.
type AlbumSuggestions struct {
	NewAlbums []NewGroup              `json:"newAlbums"`
	Photos    []AlbumSuggestionsPhoto `json:"photos"`
}

// AlbumSuggestionsResult says where Album Suggestions' changes were saved: in
// the pending changes, for the next Commit.
type AlbumSuggestionsResult struct {
	pendingSave
	// NewAlbums is how many albums were made.
	NewAlbums int `json:"newAlbums"`
	// Photos is how many photo files were put in albums.
	Photos int `json:"photos"`
}

// ApplyAlbumSuggestions makes the new albums and puts each photo in its
// albums, all as one save in the pending changes. Nothing is saved when an
// album can't be made or a photo can't be read.
func (c *Client) ApplyAlbumSuggestions(ctx context.Context, gh settings.GitHub, s AlbumSuggestions) (AlbumSuggestionsResult, error) {
	if len(s.Photos) == 0 {
		return AlbumSuggestionsResult{}, publishErr(http.StatusBadRequest, "Pick at least 1 photo to put in albums.")
	}
	adds := make([]photoAdds, 0, len(s.Photos))
	for _, p := range s.Photos {
		adds = append(adds, photoAdds{path: p.Path, ids: p.Albums})
	}
	saved, err := c.saveGroupsOnPhotos(ctx, gh, Albums, s.NewAlbums, adds)
	if err != nil {
		return AlbumSuggestionsResult{}, err
	}
	return AlbumSuggestionsResult{pendingSave: saved.pendingSave, NewAlbums: saved.made, Photos: saved.photos}, nil
}
