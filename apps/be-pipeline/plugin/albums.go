package plugin

import (
	"context"
	"encoding/json"
)

// AlbumField is the new value of one top-level field of an album file, such
// as the spotlight zones that show the album.
type AlbumField struct {
	// Album is the album's ID.
	Album string
	// Key is the field's name in the album file, one of the plugin's
	// AlbumFields.
	Key string
	// Value is the field's new value as JSON.
	Value json.RawMessage
}

// NewAlbum is an album to make.
type NewAlbum struct {
	// ID is its file name and what photos list it by.
	ID          string `json:"id"`
	Name        string `json:"name"`
	Description string `json:"description"`
	// Parent is the ID of the album it goes inside; empty for none.
	Parent string `json:"parent,omitempty"`
	// Hidden makes it hidden on the portfolio from the start.
	Hidden bool `json:"hidden,omitempty"`
}

// AlbumPhoto is the albums to put one photo file in, by ID.
type AlbumPhoto struct {
	Path   string   `json:"path"`
	Albums []string `json:"albums"`
}

// AlbumsSave is new albums to make and the albums to put each photo in, as
// a review of Album Suggestions leaves them.
type AlbumsSave struct {
	NewAlbums []NewAlbum   `json:"newAlbums"`
	Photos    []AlbumPhoto `json:"photos"`
}

// Albums changes the host's album files for a plugin: the fields its pages
// fill (its Plugin.AlbumFields), and which photos are in which albums. The
// album files themselves are read with Data.List("albums").
type Albums interface {
	// AddPhotos makes save's new albums and puts each photo in its albums,
	// all as one change waiting for Commit, or none of it: a *Failure says
	// why, such as an album that can't be made or a photo that can't be
	// read. The result is what the host's album saves answer, with how many
	// albums were made as "newAlbums" and how many photo files changed as
	// "photos", for WriteResult.
	AddPhotos(ctx context.Context, save AlbumsSave) (any, error)
	// SetFields makes each of fields in its album's file, in order, as
	// changes waiting for Commit, leaving alone the files that already have
	// them. The result is what the host's album saves answer (the files that
	// changed, before and after, and how many as "files"), for WriteResult.
	// A field that isn't one of the plugin's AlbumFields, or an album that
	// isn't there or can't be read, is a *Failure and nothing is saved.
	SetFields(ctx context.Context, fields []AlbumField) (any, error)
}
