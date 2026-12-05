package hermes

import (
	"context"
	"fmt"
	"net/http"
	"net/url"
	"os"
	"slices"
	"strings"
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// testTimeout bounds Settings' Test connection and the model list.
const testTimeout = 15 * time.Second

// defaultURL is Hermes's address when none is saved: HERMES_URL (docker-compose sets it to
// host.docker.internal), or the API server's own default.
func defaultURL() string {
	if u := strings.TrimSpace(os.Getenv("HERMES_URL")); u != "" {
		return u
	}
	return "http://127.0.0.1:8642"
}

// pipelineSkill is the skill this repo ships for Hermes (plugins/hermes/be-pipeline/skills/), which Test
// connection looks for.
const pipelineSkill = "servenup-pipeline"

// saved is the plugin's settings as kept in the settings file.
type saved struct {
	// URL is Hermes's API server address; "" uses defaultURL.
	URL string `json:"url,omitempty"`
	// Key is API_SERVER_KEY from ~/.hermes/.env. It's a secret, so it never leaves the backend.
	Key string `json:"key,omitempty"`
	// Profiles are the Hermes profiles (Bots in Hermes Desktop) the picker offers besides the
	// default one, in the order it shows them.
	Profiles []profile `json:"profiles,omitempty"`
	// Sessions is the Hermes session each pipeline page sends to, by sessionKey.
	Sessions map[string]session `json:"sessions,omitempty"`
}

// conn is the Hermes API server these settings point at.
func (s saved) conn(client *http.Client) conn {
	base := s.URL
	if base == "" {
		base = defaultURL()
	}
	return conn{http: client, base: strings.TrimRight(base, "/"), key: s.Key}
}

// publicSettings is the answer of GET /hermes/settings.
type publicSettings struct {
	URL string              `json:"url"`
	Key plugin.SecretStatus `json:"key"`
	// Profiles are the saved Hermes profiles, each with whether its key is saved.
	Profiles []publicProfile `json:"profiles"`
}

// settingsBody is the body of PUT /hermes/settings and its test: a nil Key keeps the saved one,
// "" clears it, and anything else replaces it.
type settingsBody struct {
	URL *string `json:"url"`
	Key *string `json:"key"`
}

// checkResult is the answer of POST /hermes/settings/test.
type checkResult struct {
	OK      bool   `json:"ok"`
	Message string `json:"message"`
}

// server answers the plugin's routes.
type server struct {
	settings plugin.SettingsStore
	http     *http.Client
	now      func() time.Time
}

// addRoutes adds every route of the plugin to r.
func (s *server) addRoutes(r *plugin.Router) {
	routes := map[string]http.HandlerFunc{
		"GET /hermes/settings":       s.handleSettings,
		"PUT /hermes/settings":       s.handleSaveSettings,
		"POST /hermes/settings/test": s.handleTestSettings,
		"PUT /hermes/profiles":       s.handleSaveProfiles,
		"GET /hermes/skill":          s.handleSkill,
		"GET /hermes/models":         s.handleModels,
		"POST /hermes/send":          s.handleSend,
	}
	for pattern, handle := range routes {
		r.HandleFunc(pattern, handle)
	}
}

// public is what the page may learn about cur.
func public(cur saved) publicSettings {
	return publicSettings{URL: cur.URL, Key: plugin.StatusOf(cur.Key), Profiles: publicProfiles(cur.Profiles)}
}

// read is the saved settings, answering a 500 itself when they can't be read.
func (s *server) read(w http.ResponseWriter) (saved, bool) {
	var cur saved
	if err := s.settings.Read(&cur); err != nil {
		plugin.WriteError(w, http.StatusInternalServerError, "Couldn't read the Hermes settings. Check that the backend can read its settings folder.")
		return cur, false
	}
	return cur, true
}

// handleSettings answers the saved address and whether a key is saved.
func (s *server) handleSettings(w http.ResponseWriter, _ *http.Request) {
	if cur, ok := s.read(w); ok {
		plugin.WriteJSON(w, http.StatusOK, public(cur))
	}
}

// handleSaveSettings saves the address and saves, replaces or clears the key.
func (s *server) handleSaveSettings(w http.ResponseWriter, r *http.Request) {
	var body settingsBody
	if !plugin.ReadJSON(w, r, &body, maxSettingsBody) {
		return
	}
	if msg := urlProblem(body.URL); msg != "" {
		plugin.WriteError(w, http.StatusBadRequest, msg)
		return
	}
	var cur saved
	err := s.settings.Update(&cur, func() bool {
		cur = body.apply(cur)
		return true
	})
	if err != nil {
		plugin.WriteError(w, http.StatusInternalServerError, "Couldn't save the Hermes settings. Check that the backend can write to its settings folder.")
		return
	}
	plugin.WriteJSON(w, http.StatusOK, public(cur))
}

// apply is cur with the body's address and key in place of the saved ones, where it has them.
func (b settingsBody) apply(cur saved) saved {
	if b.URL != nil {
		cur.URL = strings.TrimRight(strings.TrimSpace(*b.URL), "/")
	}
	if b.Key != nil {
		cur.Key = strings.TrimSpace(*b.Key)
	}
	return cur
}

// urlProblem says what's wrong with an address to save, or "" when it's fine or left out.
func urlProblem(raw *string) string {
	if raw == nil || strings.TrimSpace(*raw) == "" {
		return ""
	}
	u, err := url.Parse(strings.TrimSpace(*raw))
	if err != nil || (u.Scheme != "http" && u.Scheme != "https") || u.Host == "" {
		return "Write Hermes's address as http://host:port, such as http://127.0.0.1:8642."
	}
	return ""
}

// handleTestSettings checks the settings the body would save by listing Hermes's skills, without
// saving anything. A failed check is still a 200 whose message says why.
func (s *server) handleTestSettings(w http.ResponseWriter, r *http.Request) {
	var body settingsBody
	if !plugin.ReadJSON(w, r, &body, maxSettingsBody) {
		return
	}
	if msg := urlProblem(body.URL); msg != "" {
		plugin.WriteJSON(w, http.StatusOK, checkResult{Message: msg})
		return
	}
	cur, ok := s.read(w)
	if !ok {
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), testTimeout)
	defer cancel()
	plugin.WriteJSON(w, http.StatusOK, check(ctx, body.apply(cur).conn(s.http)))
}

// check lists Hermes's skills, saying whether the pipeline's own skill is among them.
func check(ctx context.Context, c conn) checkResult {
	if c.key == "" {
		return checkResult{Message: "Paste the API_SERVER_KEY from ~/.hermes/.env first."}
	}
	skills, err := c.skills(ctx)
	if err != nil {
		return checkResult{Message: err.Error()}
	}
	found := slices.ContainsFunc(skills, func(s Skill) bool { return s.Name == pipelineSkill })
	if !found {
		return checkResult{OK: true, Message: fmt.Sprintf("Connected to Hermes at %s, but it doesn't have the %s skill yet. Copy it into Hermes from the skill card below.", c.base, pipelineSkill)}
	}
	return checkResult{OK: true, Message: fmt.Sprintf("Connected to Hermes at %s, with the %s skill.", c.base, pipelineSkill)}
}
