package captions

import (
	"fmt"
	"regexp"
	"slices"
	"strings"
	"unicode/utf8"
)

// PlaceForm is one form of a caption template's place name builder: the photos it's for, by
// the fields they have a value for, and the text it makes.
type PlaceForm struct {
	// Has is the fields the photo has to have a value for, such as "city".
	Has []string `json:"has,omitempty"`
	// Lacks is the fields the photo has to have no value for, such as "state".
	Lacks []string `json:"lacks,omitempty"`
	// When is how many places the photo has to have, from templates saved before Has and
	// Lacks: "any", "0", "1", "2" or "3+". The pipeline reads it as conditions on place1 to
	// place3 and saves those instead.
	When string `json:"when,omitempty"`
	// Text is the place name, with placeholders, such as "{city}, {state}".
	Text string `json:"text"`
	// More is the lines under it, such as the romanized names under the local ones; the
	// pipeline leaves one out for a photo when it can't fill it in or it reads the same as a
	// line above it. Left out when there's none.
	More []string `json:"more,omitempty"`
}

// PlaceReplacement is an exception of a caption template's place name builder.
type PlaceReplacement struct {
	// From is the text as the place name has it.
	From string `json:"from"`
	// To is what's written instead; "" leaves it out.
	To string `json:"to"`
}

// The most forms a place name builder can have, lines a form can have under its first, fields
// a form's condition can name, exceptions a builder can have and values that never break a
// template can have; what a form can be for by its number of places; and a condition's field.
var (
	maxPlaceForms       = 20
	maxPlaceFormLines   = 9
	maxConditions       = 20
	maxReplacements     = 50
	maxNoBreak          = 100
	placeFormCounts     = []string{"", "any", "0", "1", "2", "3+"}
	conditionFieldNames = regexp.MustCompile(`^[A-Za-z]\w*$`)
)

// trimmedLines returns the lines trimmed, without empty ones, or nil when none are left.
func trimmedLines(lines []string) []string {
	var out []string
	for _, line := range lines {
		if line = strings.TrimSpace(line); line != "" {
			out = append(out, line)
		}
	}
	return out
}

// validCondition says why a form's condition can't be saved, or "": too many fields, or one
// that isn't a field name.
func validCondition(f PlaceForm) string {
	names := slices.Concat(f.Has, f.Lacks)
	if len(names) > maxConditions {
		return fmt.Sprintf("A place name form's condition can name up to %d fields.", maxConditions)
	}
	for _, name := range names {
		if !conditionFieldNames.MatchString(name) {
			return fmt.Sprintf("A place name form's condition has to name fields, not %q.", name)
		}
	}
	return ""
}

// validPlaceForm is f trimmed, or why it can't be saved.
func validPlaceForm(f PlaceForm) (PlaceForm, string) {
	if !slices.Contains(placeFormCounts, f.When) {
		return f, fmt.Sprintf("A place name form has to be for any number of places, none, 1, 2 or 3 or more, not %q.", f.When)
	}
	if problem := validCondition(f); problem != "" {
		return f, problem
	}
	f.More = trimmedLines(f.More)
	if len(f.More) > maxPlaceFormLines {
		return f, fmt.Sprintf("A place name form can have up to %d lines.", maxPlaceFormLines+1)
	}
	if utf8.RuneCountInString(strings.Join(append([]string{f.Text}, f.More...), "\n")) > maxText {
		return f, fmt.Sprintf("Keep each place name form to %d characters.", maxText)
	}
	return f, ""
}

// validPlaceForms returns forms trimmed, without empty ones, or why they can't be saved.
func validPlaceForms(forms []PlaceForm) ([]PlaceForm, string) {
	var out []PlaceForm
	for _, f := range forms {
		f.Text = strings.TrimSpace(f.Text)
		if f.Text == "" {
			continue
		}
		f, problem := validPlaceForm(f)
		if problem != "" {
			return nil, problem
		}
		out = append(out, f)
	}
	if len(out) > maxPlaceForms {
		return nil, fmt.Sprintf("A place name builder can have up to %d forms.", maxPlaceForms)
	}
	return out, ""
}

// validPlaceReplacements returns the exceptions without ones that replace nothing, or why they
// can't be saved.
func validPlaceReplacements(replacements []PlaceReplacement) ([]PlaceReplacement, string) {
	var out []PlaceReplacement
	for _, r := range replacements {
		if strings.TrimSpace(r.From) == "" {
			continue
		}
		if tooLong(r.From) || tooLong(r.To) {
			return nil, fmt.Sprintf("Keep each place name exception to %d characters.", maxText)
		}
		out = append(out, r)
	}
	if len(out) > maxReplacements {
		return nil, fmt.Sprintf("A place name builder can have up to %d exceptions.", maxReplacements)
	}
	return out, ""
}

// validNoBreak returns a template's values that never break, each trimmed and kept once,
// without empty ones, or why they can't be saved.
func validNoBreak(values []string) ([]string, string) {
	var out []string
	for _, v := range values {
		v = strings.TrimSpace(v)
		if v == "" || slices.Contains(out, v) {
			continue
		}
		if tooLong(v) {
			return nil, fmt.Sprintf("Keep each value that never breaks to %d characters.", maxText)
		}
		out = append(out, v)
	}
	if len(out) > maxNoBreak {
		return nil, fmt.Sprintf("A caption template can have up to %d values that never break.", maxNoBreak)
	}
	return out, ""
}
