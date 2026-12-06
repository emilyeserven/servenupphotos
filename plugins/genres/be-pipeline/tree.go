package genres

import (
	"context"
	"encoding/json"
	"net/http"
	"strconv"
	"strings"
	"unicode/utf8"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// TreeEntry is one genre as the Reorganize Genres page arranges it: its name
// and the genre it's a subgenre of.
type TreeEntry struct {
	// ID is the genre's ID, which photos are listed by; it never changes here.
	ID string `json:"id"`
	// Name is the genre's name as shown, such as "Traditional architecture".
	Name string `json:"name"`
	// Parent is the ID of the genre this one is a subgenre of, such as
	// "architecture", or empty for a top-level genre.
	Parent string `json:"parent"`
}

// TreeResult says where a Reorganize Genres save went: in the changes
// waiting for Commit.
type TreeResult struct {
	plugin.Saved
	// Files is how many genre files changed; the others already had it.
	Files int `json:"files"`
}

// setTree saves entries, every genre in its new order, as each genre file's
// "order" (1 first), "parent" and "name", in the changes waiting for Commit.
// A genre keeps its ID, so the photos it lists stay. Nothing is saved when
// an entry isn't a genre, a genre is left out or listed twice, a name is
// empty, too long or taken, a parent isn't one of the genres, or the parents
// go round in a loop.
func (s *server) setTree(ctx context.Context, entries []TreeEntry) (TreeResult, error) {
	if len(entries) == 0 {
		return TreeResult{}, failf(http.StatusBadRequest, "List every genre in its new order to save it.")
	}
	genres, order, err := readGenres(ctx, s.data)
	if err != nil {
		return TreeResult{}, err
	}
	if err := checkTreeIDs(genres, order, entries); err != nil {
		return TreeResult{}, err
	}
	taken, err := s.data.TakenNames(ctx)
	if err != nil {
		return TreeResult{}, err
	}
	if err := checkTree(genres, taken, entries); err != nil {
		return TreeResult{}, err
	}
	save := plugin.GroupSave{Folder: Kind.Folder, Edit: map[string]map[string]json.RawMessage{}}
	for i, e := range entries {
		save.Edit[e.ID] = treeEdits(genres[e.ID], e, i+1)
	}
	saved, err := s.groups.Save(ctx, save)
	return TreeResult{Saved: saved.Saved, Files: saved.Files}, err
}

// checkTreeIDs fails when an entry isn't a readable genre, is listed twice,
// or a genre (order is their IDs) is left out. It trims the IDs in place.
func checkTreeIDs(genres map[string]genre, order []string, entries []TreeEntry) error {
	seen := map[string]bool{}
	for i := range entries {
		id := strings.TrimSpace(entries[i].ID)
		entries[i].ID = id
		if _, ok := genres[id]; !ok {
			return failf(http.StatusNotFound, "There's no genre with the ID %q. Refresh to see what there is.", id)
		}
		if seen[id] {
			return failf(http.StatusBadRequest, "%q is in the list twice.", id)
		}
		seen[id] = true
	}
	for _, id := range order {
		if !seen[id] {
			return failf(http.StatusConflict, "The list leaves out the genre %q. Refresh to see every genre, then save again.", id)
		}
	}
	return nil
}

// checkTree fails when an entry's name is empty, too long, used twice or
// taken by something else (taken, as Data.TakenNames gives it), or its
// parent isn't another listed genre, or the parents go round in a loop. It
// trims the names and parents in place.
func checkTree(genres map[string]genre, taken map[string]string, entries []TreeEntry) error {
	own := map[string]string{}
	for id, g := range genres {
		own[id] = g.Name
	}
	others := plugin.NewGroupNames(own, taken).Taken
	parents := map[string]string{}
	for i := range entries {
		entries[i].Parent = strings.TrimSpace(entries[i].Parent)
		parents[entries[i].ID] = entries[i].Parent
	}
	names := map[string]string{}
	for i := range entries {
		e := &entries[i]
		e.Name = strings.TrimSpace(e.Name)
		if err := checkTreeName(genres[e.ID], others, names, *e); err != nil {
			return err
		}
		names[strings.ToLower(e.Name)] = e.ID
		if _, ok := parents[e.Parent]; e.Parent != "" && !ok {
			return failf(http.StatusBadRequest, "There's no genre with the ID %q to put %q under.", e.Parent, e.Name)
		}
	}
	return checkLoops(entries, parents)
}

// checkTreeName fails when e's name is empty, too long, already given to
// another entry in names (lowercase name → ID), or, when it's changed from
// current's, a name others (lowercase names → why) has.
func checkTreeName(current genre, others, names map[string]string, e TreeEntry) error {
	switch {
	case e.Name == "":
		return failf(http.StatusBadRequest, "Give the genre %q a name.", e.ID)
	case utf8.RuneCountInString(e.Name) > maxName:
		return failf(http.StatusBadRequest, "Keep the name of %q to %d characters.", e.ID, maxName)
	case names[strings.ToLower(e.Name)] != "":
		return failf(http.StatusBadRequest, "Two genres are named %q. Give each its own name.", e.Name)
	}
	if why, ok := others[strings.ToLower(e.Name)]; ok && current.Name != e.Name {
		return failf(http.StatusConflict, "%q can't be the genre's name: %s. Pick another name.", e.Name, why)
	}
	return nil
}

// checkLoops fails when following parents from an entry comes back round to
// a genre already passed, such as a genre under its own subgenre.
func checkLoops(entries []TreeEntry, parents map[string]string) error {
	for _, e := range entries {
		seen := map[string]bool{}
		for at := e.ID; at != ""; at = parents[at] {
			if seen[at] {
				return failf(http.StatusBadRequest, "%q ends up inside itself. Move it, or the genre over it, somewhere else.", e.Name)
			}
			seen[at] = true
		}
	}
	return nil
}

// treeEdits are the keys that give g e's name and parent and the place
// order, leaving out the name and parent when they're already so.
func treeEdits(g genre, e TreeEntry, order int) map[string]json.RawMessage {
	out := map[string]json.RawMessage{"order": json.RawMessage(strconv.Itoa(order))}
	if e.Parent != g.Parent {
		out["parent"] = json.RawMessage("null")
		if e.Parent != "" {
			out["parent"], _ = json.Marshal(e.Parent)
		}
	}
	if e.Name != g.Name {
		out["name"], _ = json.Marshal(e.Name)
	}
	return out
}
