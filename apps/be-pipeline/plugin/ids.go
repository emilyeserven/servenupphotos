package plugin

import "slices"

// WithoutID is ids without id, and whether it was there, such as a deleted
// photo taken out of a compare group's photos or a trip line's.
func WithoutID(ids []int, id int) ([]int, bool) {
	if !slices.Contains(ids, id) {
		return ids, false
	}
	return slices.DeleteFunc(slices.Clone(ids), func(other int) bool { return other == id }), true
}
