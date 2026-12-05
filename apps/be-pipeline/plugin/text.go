package plugin

import "strings"

// FirstText is the first of values that has text, trimmed, or "", such as a photo's custom city
// or else its city as read from the photo.
func FirstText(values ...*string) string {
	for _, v := range values {
		if v != nil && strings.TrimSpace(*v) != "" {
			return strings.TrimSpace(*v)
		}
	}
	return ""
}
