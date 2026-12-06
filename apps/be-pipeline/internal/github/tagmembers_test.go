package github

import (
	"encoding/json"
	"slices"
	"strconv"
	"strings"
	"testing"
)

// withTagFiles moves the "tags" of each photo file in files into the tag
// files, as the photo data keeps them (see Kind.ListsPhotos), so a test can
// still write a photo's tags on the photo: each tag file lists the photo's
// ID in "photos", and a tag file a photo names that files doesn't have is
// made. A photo with tags but no "id" gets one, from 101 on, by path. A file
// that isn't JSON is left as it is.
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
			ID   *int     `json:"id"`
			Tags []string `json:"tags"`
		}
		if json.Unmarshal([]byte(files[p]), &data) != nil || data.Tags == nil {
			continue
		}
		content, err := removeTopLevel([]byte(files[p]), "tags")
		if err != nil {
			t.Fatal(err)
		}
		id := next
		if data.ID != nil {
			id = *data.ID
		} else {
			if content, err = setTopLevel(content, "id", []byte(strconv.Itoa(id))); err != nil {
				t.Fatal(err)
			}
			next++
		}
		files[p] = string(content)
		for _, tag := range data.Tags {
			addTagPhoto(t, files, tag, id)
		}
	}
	return files
}

// addTagPhoto lists the photo with id in the file of tag, made when files
// doesn't have it.
func addTagPhoto(t *testing.T, files map[string]string, tag string, id int) {
	t.Helper()
	p := dataRoot + "/tags/" + tag + ".json"
	content, ok := files[p]
	if !ok {
		content = `{"id":"` + tag + `","name":"` + tag + `","description":""}`
	}
	after, err := withMemberEdits([]byte(content), tag, []memberEdit{{photo: id, ids: []string{tag}}})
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
