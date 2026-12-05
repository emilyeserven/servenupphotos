package hermes

import (
	_ "embed"
	"net/http"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// skillFile is the pipeline's skill for Hermes (skills/servenup-pipeline/SKILL.md), built into the
// backend so Settings can show it for copying.
//
//go:embed skills/servenup-pipeline/SKILL.md
var skillFile string

// skillAnswer is the answer of GET /hermes/skill.
type skillAnswer struct {
	// Name is the skill's name, which is also its folder's name in Hermes's skills folder.
	Name string `json:"name"`
	// Content is the whole SKILL.md, to copy into Hermes.
	Content string `json:"content"`
}

// handleSkill answers the pipeline's skill, for Settings → Hermes to copy.
func (s *server) handleSkill(w http.ResponseWriter, _ *http.Request) {
	plugin.WriteJSON(w, http.StatusOK, skillAnswer{Name: pipelineSkill, Content: skillFile})
}
