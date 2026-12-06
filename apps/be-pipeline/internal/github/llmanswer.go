package github

import (
	"net/http"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// parseLLMAnswer reads the JSON object in text, an LLM's answer, into
// answer, as plugin.ParseLLMAnswer does, failing with a 400 the user can
// read.
func parseLLMAnswer(text string, answer any) *PublishError {
	if err := plugin.ParseLLMAnswer(text, answer); err != nil {
		return publishErr(http.StatusBadRequest, "%s", err.Error())
	}
	return nil
}

// matchName is plugin.MatchName: a name as an LLM's answer gave it, made
// ready for matching to a photo.
var matchName = plugin.MatchName

// sameName is plugin.SameName: whether name, as an answer gave it, names
// the photo called photo.
var sameName = plugin.SameName
