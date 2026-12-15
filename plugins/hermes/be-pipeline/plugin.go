// Package hermes registers the Hermes plugin: it sends the pipeline's prompts to Hermes Agent's
// API server and puts the answer in the page's answer box, in one Hermes session per pipeline
// page and with the model picked beside the Send button (plugins/hermes/docs/README.md). The address and API
// key are saved on its Settings page; the key never leaves the backend.
//
// > Frontend analogy: this is a BFF in front of Hermes. The browser asks the pipeline's backend,
// which adds the secret key and talks to Hermes, so the key never reaches the page and Hermes
// needs no CORS setup.
package hermes

import (
	"net/http"
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// ID is the plugin's folder name under plugins/, and the start of its routes' paths (/hermes).
const ID = "hermes"

// sendTimeout bounds one prompt sent to Hermes: an agent turn over many photos, with tools, can
// take minutes.
const sendTimeout = 15 * time.Minute

func init() {
	plugin.Register(plugin.Plugin{
		ID:          ID,
		Name:        "Hermes",
		Description: "Sends the pipeline's prompts to Hermes Agent and puts its answer in the answer box, with the model you pick.",
		Icon:        "bot",
		// Every part of Hermes talks to an LLM, so it's off while the LLM
		// features are off in Settings.
		NeedsLLM: true,
		Timeouts: map[string]time.Duration{"/" + ID + "/send": sendTimeout},
		Routes: func(r *plugin.Router, s plugin.Services) {
			(&server{settings: s.Settings, http: &http.Client{}, now: time.Now}).addRoutes(r)
		},
	})
}
