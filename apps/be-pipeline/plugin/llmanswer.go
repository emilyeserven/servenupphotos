package plugin

import (
	"encoding/json"
	"fmt"
	"strings"
)

// UnreadableAnswer is what every answer box says when the pasted text has no
// JSON object in it. The browser's readPastedObject (lib/pasted-json.ts)
// says the same.
const UnreadableAnswer = "The answer has no JSON object that can be read. Paste the LLM's whole answer, from { to }, or ask it to answer with only the JSON."

// ParseLLMAnswer reads the JSON object in text, an LLM's answer, into answer.
// The object may be inside a code block or have words around it: everything
// before its first { and after its last } is ignored. The error it returns is
// one the user can read, asking them to paste the whole answer or to ask the
// LLM for only the JSON; answer it as a 400. Every prompt that asks the LLM
// for JSON (Bulk Tagging, Tag pruning, Tag library, album and genre
// suggestions, alt text) reads the answer with it; each then checks the
// answer has something in it. Curly double quotes (“ ”) around keys and
// values, which text copied from a chat app often has, are read as straight
// ones.
func ParseLLMAnswer(text string, answer any) error {
	start, end := strings.Index(text, "{"), strings.LastIndex(text, "}")
	if start < 0 || end < start {
		return AnswerError(UnreadableAnswer)
	}
	if err := unmarshalPasted(text[start:end+1], answer); err != nil {
		return AnswerError(fmt.Sprintf("The answer isn't the JSON the prompt asks for (%v). Ask the LLM to answer with only that JSON.", err))
	}
	return nil
}

// AnswerError is why a pasted LLM answer can't be read, as sentences for the
// page, such as UnreadableAnswer.
type AnswerError string

// Error is the sentences the page shows.
func (e AnswerError) Error() string { return string(e) }

// quotesAround is the quotes, straight or curly, an answer sometimes leaves
// around a name.
const quotesAround = "\"'“”‘’"

// MatchName is a name as an LLM's answer gave it, made ready for matching to
// a photo: trimmed, without quotes around it or a ".json" ending, in lower
// case, so "IMG_1.JSON" matches the photo img_1. Every lookup of a photo by a
// name in a pasted answer compares with it; the browser's matchName
// (lib/pasted-json.ts) does the same.
func MatchName(name string) string {
	clean := strings.TrimSpace(strings.Trim(strings.TrimSpace(name), quotesAround))
	if strings.HasSuffix(strings.ToLower(clean), ".json") {
		clean = clean[:len(clean)-len(".json")]
	}
	return strings.ToLower(clean)
}

// SameName reports whether name, as an answer gave it, names the photo
// called photo, matching both with MatchName.
func SameName(name, photo string) bool {
	return MatchName(name) == MatchName(photo)
}

// straightQuotes makes every curly double quote (“ ”) straight ("), leaving
// curly single quotes (‘ ’) as they are.
var straightQuotes = strings.NewReplacer("“", `"`, "”", `"`)

// unmarshalPasted reads the JSON in text into answer. When it doesn't read as
// it is, it's read again with its curly double quotes made straight, so an
// answer copied with them around its keys and values still reads, while one
// that only has them inside its values is read untouched. When neither reads,
// it returns the error from the text as it was pasted.
func unmarshalPasted(text string, answer any) error {
	err := json.Unmarshal([]byte(text), answer)
	if err == nil {
		return nil
	}
	straight := straightQuotes.Replace(text)
	if straight == text || json.Unmarshal([]byte(straight), answer) != nil {
		return err
	}
	return nil
}

// AnswerNames is the photo names an LLM's answer lists, as it wrote them, in its order: name reads
// one entry's photo name.
func AnswerNames[T any](entries []T, name func(T) string) []string {
	out := make([]string, 0, len(entries))
	for _, e := range entries {
		out = append(out, name(e))
	}
	return out
}
