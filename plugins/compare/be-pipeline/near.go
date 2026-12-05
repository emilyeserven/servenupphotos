package compare

import (
	"encoding/json"
	"strings"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// nearPhoto is a photo that can be found as a near duplicate.
type nearPhoto struct {
	id int
	// hash is the photo's perceptual hash; hashed is false while it has none.
	hash   uint64
	hashed bool
	// group is the compare group it's in, or "" for none.
	group string
	// name is its title, or else its original file name.
	name string
}

// photoFields is the part of a photo file nearPhoto reads.
type photoFields struct {
	ID             int     `json:"id"`
	Title          *string `json:"title"`
	File           string  `json:"file"`
	PerceptualHash *string `json:"perceptualHash"`
}

func trimmed(s *string) string {
	if s == nil {
		return ""
	}
	return strings.TrimSpace(*s)
}

// newNearPhoto is the photo file with content as a nearPhoto, with its group
// from marks, or false for one that can't be read, has no ID, or is
// unselected, since its images may be gone.
func newNearPhoto(content json.RawMessage, marks map[int]Mark) (nearPhoto, bool) {
	var f photoFields
	if json.Unmarshal(content, &f) != nil || f.ID < 1 || marks[f.ID].Unselected != nil {
		return nearPhoto{}, false
	}
	photo := nearPhoto{id: f.ID, group: trimmed(marks[f.ID].Group), name: trimmed(f.Title)}
	if photo.name == "" {
		photo.name = strings.TrimSpace(f.File)
	}
	photo.hash, photo.hashed = plugin.ParsePerceptualHash(trimmed(f.PerceptualHash))
	return photo, true
}

// nearPhotos is every photo file that can be a near duplicate, in the order
// given, leaving out the one with the ID except.
func nearPhotos(photos []json.RawMessage, marks map[int]Mark, except int) []nearPhoto {
	var out []nearPhoto
	for _, content := range photos {
		if photo, ok := newNearPhoto(content, marks); ok && photo.id != except {
			out = append(out, photo)
		}
	}
	return out
}

// isNear reports whether a and b both have hashes that differ by at most
// plugin.NearDuplicateBits bits.
func isNear(a, b nearPhoto) bool {
	return a.hashed && b.hashed && plugin.PerceptualDistance(a.hash, b.hash) <= plugin.NearDuplicateBits
}

// groupName is the compare group near duplicates go in: the first group one
// of them is in already, or else a new one named after the first of them.
func groupName(photos []nearPhoto) string {
	for _, p := range photos {
		if p.group != "" {
			return p.group
		}
	}
	return "Near duplicates of " + photos[0].name
}

// joinGroup puts each of photos that isn't in a compare group into the one
// called name, in files by file ID, from its mark in marks. Photos already in
// another group are left in it, so a group being compared never loses a photo.
func joinGroup(photos []nearPhoto, name string, marks map[int]Mark, files map[string]any) {
	for _, p := range photos {
		if p.group != "" {
			continue
		}
		m, ok := marks[p.id]
		if !ok {
			m = emptyMark(p.id)
		}
		group := name
		m.Group, m.Winner = &group, false
		files[fileID(p.id)] = m
	}
}

// NearDuplicates is a compare group near duplicates were put in, with the
// photos in it that look alike.
type NearDuplicates struct {
	// Group is the compare group's name.
	Group string `json:"group"`
	// Photos are the IDs of the photos in it that look alike: for a newly
	// saved photo, the ones it looks like.
	Photos []int `json:"photos"`
}

// groupPhotos are the IDs of the photos in set that are in the group called
// name once it's joined.
func groupPhotos(set []nearPhoto, name string) []int {
	var ids []int
	for _, p := range set {
		if p.group == "" || p.group == name {
			ids = append(ids, p.id)
		}
	}
	return ids
}

// nearSets are the sets of two or more photos linked by looking nearly the
// same, each photo with the next or by way of others, in the order given.
func nearSets(photos []nearPhoto) [][]nearPhoto {
	parent := make([]int, len(photos))
	for i := range parent {
		parent[i] = i
	}
	root := func(i int) int {
		for parent[i] != i {
			parent[i] = parent[parent[i]]
			i = parent[i]
		}
		return i
	}
	for i := range photos {
		for j := i + 1; j < len(photos); j++ {
			if isNear(photos[i], photos[j]) {
				parent[root(j)] = root(i)
			}
		}
	}
	return setsOf(photos, root)
}

// setsOf groups photos by root, keeping the groups of two or more.
func setsOf(photos []nearPhoto, root func(int) int) [][]nearPhoto {
	byRoot := map[int][]nearPhoto{}
	var order []int
	for i, p := range photos {
		r := root(i)
		if len(byRoot[r]) == 0 {
			order = append(order, r)
		}
		byRoot[r] = append(byRoot[r], p)
	}
	var sets [][]nearPhoto
	for _, r := range order {
		if len(byRoot[r]) > 1 {
			sets = append(sets, byRoot[r])
		}
	}
	return sets
}

// groupAll puts each set of photos that look nearly the same, by way of each
// other, in a compare group, returning the marks to save by file ID and the
// groups that gained photos.
func groupAll(photos []nearPhoto, marks map[int]Mark) (map[string]any, []NearDuplicates) {
	files := map[string]any{}
	groups := []NearDuplicates{}
	for _, set := range nearSets(photos) {
		name := groupName(set)
		before := len(files)
		joinGroup(set, name, marks, files)
		if len(files) == before {
			continue
		}
		groups = append(groups, NearDuplicates{Group: name, Photos: groupPhotos(set, name)})
	}
	return files, groups
}

// groupOne puts photo in a compare group with every one of others it looks
// nearly the same as, returning the marks to save by file ID and the group,
// or nil when it looks like none of them.
func groupOne(photo nearPhoto, others []nearPhoto, marks map[int]Mark) (map[string]any, *NearDuplicates) {
	if !photo.hashed {
		return nil, nil
	}
	var near []nearPhoto
	for _, other := range others {
		if isNear(photo, other) {
			near = append(near, other)
		}
	}
	if len(near) == 0 {
		return nil, nil
	}
	name := groupName(near)
	files := map[string]any{}
	joinGroup(append(near, photo), name, marks, files)
	found := &NearDuplicates{Group: name, Photos: []int{}}
	for _, n := range near {
		found.Photos = append(found.Photos, n.id)
	}
	return files, found
}
