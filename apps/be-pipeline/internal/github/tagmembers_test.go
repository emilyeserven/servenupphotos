package github

import (
	"encoding/json"
	"slices"
	"strconv"
	"strings"
	"testing"
)

// withTagFiles moves the "tags" and "albums" of each photo file in files
// into the tag and album files, as the photo data keeps them (see
// Kind.ListsPhotos), so a test can still write a photo's tags and albums on
// the photo: each group file lists the photo's ID in "photos", and a group
// file a photo names that files doesn't have is made. A photo with tags or
// albums but no "id" gets one, from 101 on, by path. A file that isn't JSON
// is left as it is.
func withTagFiles(t *testing.T, files map[string]string) map[string]string {
	t.Helper()
	paths := make([]string, 0, len(files))
	for p := range files {
		if strings.HasPrefix(p, photosDir) && !strings.HasSuffix(p, AllPhotosFile) {
			paths = append(paths, p)
		}
	}
	slices.Sort(paths)
	next := 101
	for _, p := range paths {
		var data struct {
			ID     *int     `json:"id"`
			Tags   []string `json:"tags"`
			Albums []string `json:"albums"`
		}
		if json.Unmarshal([]byte(files[p]), &data) != nil || (data.Tags == nil && data.Albums == nil) {
			continue
		}
		content := []byte(files[p])
		for _, key := range []string{"tags", "albums"} {
			var err error
			if content, err = removeTopLevel(content, key); err != nil {
				t.Fatal(err)
			}
		}
		id := next
		if data.ID != nil {
			id = *data.ID
		} else {
			var err error
			if content, err = setTopLevel(content, "id", []byte(strconv.Itoa(id))); err != nil {
				t.Fatal(err)
			}
			next++
		}
		files[p] = string(content)
		for _, tag := range data.Tags {
			addGroupPhoto(t, files, "tags", tag, id)
		}
		for _, album := range data.Albums {
			addGroupPhoto(t, files, "albums", album, id)
		}
	}
	return files
}

// addGroupPhoto lists the photo with id in the file of the group with that
// ID in folder (tags or albums), made when files doesn't have it.
func addGroupPhoto(t *testing.T, files map[string]string, folder, group string, id int) {
	t.Helper()
	p := dataRoot + "/" + folder + "/" + group + ".json"
	content, ok := files[p]
	if !ok {
		content = `{"id":"` + group + `","name":"` + group + `","description":""}`
	}
	after, err := withMemberEdits([]byte(content), group, []memberEdit{{photo: id, ids: []string{group}}})
	if err != nil {
		t.Fatal(err)
	}
	files[p] = string(after)
}

// photoTags is the tags of the photo with id as the next Commit will have
// them, from the tag files that list it.
func photoTags(t *testing.T, c *Client, id int) []string {
	t.Helper()
	w, perr := c.workspace(t.Context(), baseURLSettings)
	if perr != nil {
		t.Fatal(perr)
	}
	tags := w.photoMembers()[Tags.Folder][id]
	slices.Sort(tags)
	return tags
}
