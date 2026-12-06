package genres

import (
	"context"
	"encoding/json"
	"net/http"
	"regexp"
	"strings"
	"unicode/utf8"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// genre is one readable genre file, as the plugin reads it.
type genre struct {
	ID          string
	Name        string
	Description string
	// Parent is the ID of the genre it's a subgenre of, or "" at the top
	// level.
	Parent string
}

// readGenres is every readable genre file as the next Commit will have
// them, by ID, and their IDs in the files' order.
func readGenres(ctx context.Context, data plugin.Data) (map[string]genre, []string, error) {
	files, err := data.List(ctx, Kind.Folder)
	if err != nil {
		return nil, nil, err
	}
	out := map[string]genre{}
	var order []string
	for _, raw := range files {
		var f struct {
			ID, Name, Description string
			Parent                *string
		}
		if json.Unmarshal(raw, &f) != nil || f.ID == "" {
			continue
		}
		if _, dup := out[f.ID]; !dup {
			order = append(order, f.ID)
		}
		out[f.ID] = genre{ID: f.ID, Name: f.Name, Description: f.Description, Parent: plugin.FirstText(f.Parent)}
	}
	return out, order, nil
}

// photo is one readable photo file and the IDs of the genres that list it.
type photo struct {
	plugin.PhotoFile
	genres []string
}

// readPhoto reads f's genres, under its "genres" key as the host gives it.
func readPhoto(f plugin.PhotoFile) photo {
	var data struct{ Genres []string }
	_ = json.Unmarshal(f.Data, &data)
	return photo{PhotoFile: f, genres: data.Genres}
}

// readPhotos is readPhoto of each of files.
func readPhotos(files []plugin.PhotoFile) []photo {
	return plugin.ReadEach(files, readPhoto)
}

// failf is a failure the page shows (plugin.Failf).
var failf = plugin.Failf

// genreIDPattern is what a genre's ID looks like: lowercase kebab-case.
var genreIDPattern = regexp.MustCompile(`^[a-z0-9]+(-[a-z0-9]+)*$`)

const (
	// maxName is the longest name, in characters, a genre can have.
	maxName = 100
	// maxDescription is the longest description a genre can have.
	maxDescription = 1000
)

// NewGenre is a genre to make, as the review left it.
type NewGenre struct {
	ID          string `json:"id"`
	Name        string `json:"name"`
	Description string `json:"description"`
	// Parent is the ID of the genre it's a subgenre of, an existing genre or
	// another new one, or "" for none.
	Parent string `json:"parent,omitempty"`
}

// newGenreJSON is a new genre file; the host fills in its "photos".
type newGenreJSON struct {
	ID          string  `json:"id"`
	Name        string  `json:"name"`
	Description string  `json:"description"`
	Parent      *string `json:"parent,omitempty"`
}

// newGenreFiles is the file of each of made, new genres, by ID, checked
// against genres, the genres there are, and taken, every name taken (as
// Data.TakenNames gives them). A new genre's parent is one of genres or
// another of made.
func newGenreFiles(genres map[string]genre, taken map[string]string, made []NewGenre) (map[string]any, error) {
	out := map[string]any{}
	for _, g := range plugin.ParentsFirst(made, func(g NewGenre) string { return g.ID }, func(g NewGenre) string { return g.Parent }) {
		f := newGenreJSON{ID: strings.TrimSpace(g.ID), Name: strings.TrimSpace(g.Name), Description: strings.TrimSpace(g.Description)}
		if why := checkNewGenre(f, taken); why != "" {
			return nil, failf(http.StatusConflict, "%s: %s Nothing was changed.", f.ID, why)
		}
		if parent := strings.TrimSpace(g.Parent); parent != "" {
			if _, isGenre := genres[parent]; !isGenre && out[parent] == nil {
				return nil, failf(http.StatusBadRequest, "%s: There's no genre with the ID %q to be the parent. Nothing was changed.", f.ID, parent)
			}
			f.Parent = &parent
		}
		out[f.ID] = f
		taken[f.ID], taken[strings.ToLower(f.Name)] = "a genre has that name", "a genre has that name"
	}
	return out, nil
}

// checkNewGenre says why f can't be a new genre, or "": its name is empty
// or too long, its ID isn't lowercase kebab-case or is too long, its
// description is too long, or its ID or name is taken (lowercased IDs and
// names → why, as Data.TakenNames gives them).
func checkNewGenre(f newGenreJSON, taken map[string]string) string {
	switch {
	case f.Name == "":
		return "Give the genre a name."
	case utf8.RuneCountInString(f.Name) > maxName:
		return "Keep the name to 100 characters."
	case len(f.ID) > plugin.MaxGroupIDLength || !genreIDPattern.MatchString(f.ID):
		return "Use an ID of up to 100 lowercase letters and numbers, with single dashes between words."
	case utf8.RuneCountInString(f.Description) > maxDescription:
		return "Keep the description to 1000 characters."
	}
	for _, name := range []string{f.ID, strings.ToLower(f.Name)} {
		if why, ok := taken[name]; ok {
			return "It can't be a new genre: " + why + "."
		}
	}
	return ""
}
