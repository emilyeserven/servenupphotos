package httpapi

import (
	"net/http"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// llmOn reports whether the LLM features are on in store's settings
// (Settings → LLM features). They're on with no store, as in tests, and off
// when the settings file can't be read, so a broken file never lets an LLM
// feature through.
func llmOn(store *settings.Store) func() bool {
	return func() bool {
		if store == nil {
			return true
		}
		on, err := store.LLMOn()
		return err == nil && on
	}
}

// requireLLM is h for a route that is an LLM feature, such as Alt Text's
// pick, preview and save: it answers 403 while the LLM features are off, as
// a plugin's routes added with plugin.Router.HandleLLM do. pnpm check
// llm-switch fails on a host route that reads an LLM's answer or picks photos
// for a prompt without it.
//
// > Frontend analogy: it's a route guard, like a TanStack Router beforeLoad
// that redirects while a feature flag is off, but on the API instead of the
// page, so the flag holds even for a request that skips the UI.
func requireLLM(store *settings.Store, h http.HandlerFunc) http.HandlerFunc {
	on := llmOn(store)
	return func(w http.ResponseWriter, r *http.Request) {
		if !on() {
			writeError(w, http.StatusForbidden, plugin.LLMOffMessage)
			return
		}
		h(w, r)
	}
}
