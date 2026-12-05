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
	// group is the ID of the compare group it's in, or "" for none.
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

// groupSet is every compare group, by ID, with the changes near duplicates
// make to them.
type groupSet struct {
	byID map[string]*Group
	// ofPhoto is the ID of the group each photo is being compared in.
	ofPhoto map[int]string
	// hidden is the photos that lost in a group, whose images may be gone.
	hidden map[int]bool
	// changed is the IDs of the groups to save.
	changed map[string]bool
}

// newGroupSet is groups, ready to be joined.
func newGroupSet(groups []Group) *groupSet {
	s := &groupSet{byID: map[string]*Group{}, ofPhoto: map[int]string{}, hidden: map[int]bool{}, changed: map[string]bool{}}
	for _, g := range groups {
		g.Photos, g.Winners = orEmpty(g.Photos), orEmpty(g.Winners)
		if g.Unselected == nil {
			g.Unselected = []Unselected{}
		}
		s.byID[g.ID] = &g
		for _, id := range g.Photos {
			s.ofPhoto[id] = g.ID
		}
		for _, u := range g.Unselected {
			s.hidden[u.ID] = true
		}
	}
	return s
}

// newNearPhoto is the photo file with content as a nearPhoto, with the group
// it's in, or false for one that can't be read, has no ID, or lost in a
// group, since its images may be gone.
func (s *groupSet) newNearPhoto(content json.RawMessage) (nearPhoto, bool) {
	var f photoFields
	if json.Unmarshal(content, &f) != nil || f.ID < 1 || s.hidden[f.ID] {
		return nearPhoto{}, false
	}
	photo := nearPhoto{id: f.ID, group: s.ofPhoto[f.ID], name: trimmed(f.Title)}
	if photo.name == "" {
		photo.name = strings.TrimSpace(f.File)
	}
	photo.hash, photo.hashed = plugin.ParsePerceptualHash(trimmed(f.PerceptualHash))
	return photo, true
}

// nearPhotos is every photo file that can be a near duplicate, in the order
// given, leaving out the one with the ID except.
func (s *groupSet) nearPhotos(photos []json.RawMessage, except int) []nearPhoto {
	var out []nearPhoto
	for _, content := range photos {
		if photo, ok := s.newNearPhoto(content); ok && photo.id != except {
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

// target is the compare group near duplicates go in: the first group one of
// them is in already, or else a new one named after the first of them.
func (s *groupSet) target(photos []nearPhoto) *Group {
	for _, p := range photos {
		if p.group != "" {
			return s.byID[p.group]
		}
	}
	name := "Near duplicates of " + photos[0].name
	taken := map[string]bool{}
	for id := range s.byID {
		taken[id] = true
	}
	g := &Group{ID: newID(name, taken), Name: name, Photos: []int{}, Winners: []int{}, Unselected: []Unselected{}}
	s.byID[g.ID] = g
	return g
}

// join puts each of photos that isn't in a compare group into g. Photos
// already in another group are left in it, so a group being compared never
// loses a photo. It reports whether g gained any.
func (s *groupSet) join(photos []nearPhoto, g *Group) bool {
	joined := false
	for _, p := range photos {
		if p.group != "" {
			continue
		}
		g.Photos = append(g.Photos, p.id)
		s.ofPhoto[p.id] = g.ID
		joined = true
	}
	if joined {
		s.changed[g.ID] = true
	}
	return joined
}

// files is each group that changed, by file ID, for SaveAll.
func (s *groupSet) files() map[string]any {
	out := map[string]any{}
	for id := range s.changed {
		out[id] = *s.byID[id]
	}
	return out
}

// NearDuplicates is a compare group near duplicates were put in, with the
// photos in it that look alike.
type NearDuplicates struct {
	// ID is the compare group's ID.
	ID string `json:"id"`
	// Group is the compare group's name.
	Group string `json:"group"`
	// Photos are the IDs of the photos in it that look alike: for a newly
	// saved photo, the ones it looks like.
	Photos []int `json:"photos"`
}

// groupPhotos are the IDs of the photos in set that are in the group with
// the ID once it's joined.
func groupPhotos(set []nearPhoto, id string) []int {
	var ids []int
	for _, p := range set {
		if p.group == "" || p.group == id {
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
// other, in a compare group in s, returning the groups that gained photos.
func (s *groupSet) groupAll(photos []nearPhoto) []NearDuplicates {
	groups := []NearDuplicates{}
	for _, set := range nearSets(photos) {
		g := s.target(set)
		if !s.join(set, g) {
			continue
		}
		groups = append(groups, NearDuplicates{ID: g.ID, Group: g.Name, Photos: groupPhotos(set, g.ID)})
	}
	return groups
}

// groupOne puts photo in a compare group in s with every one of others it
// looks nearly the same as, returning the group, or nil when it looks like
// none of them.
func (s *groupSet) groupOne(photo nearPhoto, others []nearPhoto) *NearDuplicates {
	if !photo.hashed {
		return nil
	}
	var near []nearPhoto
	for _, other := range others {
		if isNear(photo, other) {
			near = append(near, other)
		}
	}
	if len(near) == 0 {
		return nil
	}
	g := s.target(near)
	s.join(append(near, photo), g)
	found := &NearDuplicates{ID: g.ID, Group: g.Name, Photos: []int{}}
	for _, n := range near {
		found.Photos = append(found.Photos, n.id)
	}
	return found
}
