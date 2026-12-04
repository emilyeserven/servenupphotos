package posttoinstagram

import (
	"context"
	"net/http"
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// connectionTestTimeout bounds Settings' Test connection.
const connectionTestTimeout = 10 * time.Second

// secretStatus is all the page ever learns about the token: whether one is
// saved, and for a long one, its last four characters.
type secretStatus struct {
	Set   bool   `json:"set"`
	Last4 string `json:"last4,omitempty"`
}

// publicSettings is the answer of GET /post-to-instagram/settings.
type publicSettings struct {
	Token secretStatus `json:"token"`
}

// settingsBody is the body of PUT /post-to-instagram/settings and its test:
// a nil Token keeps the saved one, "" clears it, and anything else replaces
// it.
type settingsBody struct {
	Token *string `json:"token"`
}

// checkResult is the answer of POST /post-to-instagram/settings/test.
type checkResult struct {
	OK      bool   `json:"ok"`
	Message string `json:"message"`
}

// status is what the page may learn about token.
func status(token string) secretStatus {
	switch {
	case token == "":
		return secretStatus{}
	case len(token) < 12:
		return secretStatus{Set: true}
	}
	return secretStatus{Set: true, Last4: token[len(token)-4:]}
}

// handleSettings answers whether a token is saved.
func (s *server) handleSettings(w http.ResponseWriter, _ *http.Request) {
	cur, err := s.tokens.Get()
	if err != nil {
		plugin.WriteError(w, http.StatusInternalServerError, "Couldn't read the settings. Check that the backend can read its settings folder.")
		return
	}
	plugin.WriteJSON(w, http.StatusOK, publicSettings{Token: status(cur.Token)})
}

// handleSaveSettings saves, replaces or clears the token. A new token counts
// as just saved, so the scheduler refreshes it a week from now.
func (s *server) handleSaveSettings(w http.ResponseWriter, r *http.Request) {
	var body settingsBody
	if !plugin.ReadJSON(w, r, &body, maxBody) {
		return
	}
	cur, err := s.tokens.Get()
	if err == nil && body.Token != nil {
		cur, err = s.tokens.Set(*body.Token, s.now())
	}
	if err != nil {
		plugin.WriteError(w, http.StatusInternalServerError, "Couldn't save the settings. Check that the backend can write to its settings folder.")
		return
	}
	plugin.WriteJSON(w, http.StatusOK, publicSettings{Token: status(cur.Token)})
}

// handleTestSettings checks the token the body would save (the saved one
// when it keeps it) by asking Instagram which account it's for, without
// saving anything. A failed check is still a 200 whose message says why.
func (s *server) handleTestSettings(w http.ResponseWriter, r *http.Request) {
	var body settingsBody
	if !plugin.ReadJSON(w, r, &body, maxBody) {
		return
	}
	cur, err := s.tokens.Get()
	if err != nil {
		plugin.WriteError(w, http.StatusInternalServerError, "Couldn't read the settings. Check that the backend can read its settings folder.")
		return
	}
	token := cur.Token
	if body.Token != nil {
		token = *body.Token
	}
	ctx, cancel := context.WithTimeout(r.Context(), connectionTestTimeout)
	defer cancel()
	plugin.WriteJSON(w, http.StatusOK, s.check(ctx, token))
}

// check asks Instagram which account token is for.
func (s *server) check(ctx context.Context, token string) checkResult {
	if token == "" {
		return checkResult{Message: "Paste an Instagram access token first."}
	}
	me, err := s.scheduler.API.Me(ctx, token)
	if err != nil {
		return checkResult{Message: err.Error()}
	}
	return checkResult{OK: true, Message: "Connected to Instagram as @" + me.Username + "."}
}
