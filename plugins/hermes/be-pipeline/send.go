package hermes

import (
	"context"
	"encoding/json"
	"net/http"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// maxSettingsBody is the largest settings body the routes read.
const maxSettingsBody = 64 << 10

// maxSendBody is the largest prompt body POST /hermes/send reads: a prompt for many photos, with
// their links and the tag list, runs to a few hundred kilobytes.
const maxSendBody = 4 << 20

// maxFeature is the longest page name a session may be kept under, in characters.
const maxFeature = 80

// sessionPrefix starts the title of every session the pipeline starts in Hermes, so they're easy
// to find in its dashboard.
const sessionPrefix = "ServenUp · "

// answerInstructions is added on top of Hermes's own system prompt for every turn the pipeline
// sends, since the answer goes straight into a box that reads JSON.
const answerInstructions = "You are answering a prompt from the ServenUp photo pipeline. " +
	"Use the servenup-pipeline skill if you have it. " +
	"Reply with only what the prompt asks for: when it asks for JSON, reply with the JSON alone, " +
	"with no code fence and no words before or after it."

// Model is one model the picker offers.
type Model struct {
	// Provider is Hermes's slug for the provider that runs it, such as "anthropic".
	Provider string `json:"provider"`
	// ProviderName is the provider as Hermes's dashboard names it, such as "Anthropic".
	ProviderName string `json:"providerName"`
	// Model is the model's ID, such as "claude-sonnet-5-5".
	Model string `json:"model"`
}

// modelList is the answer of GET /hermes/models.
type modelList struct {
	// Models are the models of every provider signed in on Hermes, provider by provider.
	Models []Model `json:"models"`
	// Default is the model Hermes uses when none is picked; empty fields when it doesn't say.
	Default Model `json:"default"`
}

// handleModels lists the models Hermes can send a prompt to, for the picker beside Send: the
// default profile's, or the ?profile= one's.
func (s *server) handleModels(w http.ResponseWriter, r *http.Request) {
	cur, ok := s.read(w)
	if !ok {
		return
	}
	c, err := cur.connFor(s.http, r.URL.Query().Get("profile"))
	if err != nil {
		plugin.WriteError(w, http.StatusBadRequest, err.Error())
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), testTimeout)
	defer cancel()
	opts, err := c.models(ctx)
	if err != nil {
		plugin.WriteError(w, http.StatusBadGateway, err.Error())
		return
	}
	plugin.WriteJSON(w, http.StatusOK, listModels(opts))
}

// listModels flattens Hermes's providers into the picker's list, leaving out providers that
// aren't signed in.
func listModels(opts modelOptions) modelList {
	out := modelList{Models: []Model{}, Default: Model{Provider: opts.Provider, Model: opts.Model}}
	for _, p := range opts.Providers {
		if p.Slug == "" || (p.Authenticated != nil && !*p.Authenticated) {
			continue
		}
		name := orText(p.Name, p.Slug)
		if p.Slug == opts.Provider {
			out.Default.ProviderName = name
		}
		for _, raw := range p.Models {
			if id := modelID(raw); id != "" {
				out.Models = append(out.Models, Model{Provider: p.Slug, ProviderName: name, Model: id})
			}
		}
	}
	return out
}

// modelID is a model's ID in Hermes's list, which gives each model as its ID or as an object
// with one; "" when it has none.
func modelID(raw json.RawMessage) string {
	var id string
	if json.Unmarshal(raw, &id) == nil {
		return id
	}
	var obj struct {
		ID    string `json:"id"`
		Model string `json:"model"`
		Name  string `json:"name"`
	}
	if json.Unmarshal(raw, &obj) != nil {
		return ""
	}
	return orText(obj.ID, orText(obj.Model, obj.Name))
}

// sendBody is the body of POST /hermes/send.
type sendBody struct {
	// Feature is the pipeline page sending it, such as "Bulk tagging": each page keeps its own
	// Hermes session.
	Feature string `json:"feature"`
	Prompt  string `json:"prompt"`
	// Profile is the Hermes profile (Bot) to send to, by name; "" is the default one.
	Profile string `json:"profile"`
	// Provider and Model pick the model; both empty leaves it to Hermes.
	Provider string `json:"provider"`
	Model    string `json:"model"`
	// NewSession starts a fresh Hermes session for the page instead of continuing its last one.
	NewSession bool `json:"newSession"`
}

// problem says what's wrong with the body, or "".
func (b sendBody) problem() string {
	switch {
	case strings.TrimSpace(b.Feature) == "" || utf8.RuneCountInString(b.Feature) > maxFeature:
		return "Say which page is sending the prompt."
	case strings.TrimSpace(b.Prompt) == "":
		return "The prompt is empty. Wait for the page to finish loading, then send it again."
	case (b.Provider == "") != (b.Model == ""):
		return "Pick a model from the list, or Hermes default."
	}
	return ""
}

// sendResult is the answer of POST /hermes/send.
type sendResult struct {
	// Answer is Hermes's reply, for the page's answer box.
	Answer string `json:"answer"`
	// SessionID and SessionTitle are the Hermes session it was sent in.
	SessionID    string `json:"sessionId"`
	SessionTitle string `json:"sessionTitle"`
	// Provider and Model are what answered, as Hermes reports it, which can differ from the pick
	// when the session's model was set in Hermes with /model.
	Provider string `json:"provider"`
	Model    string `json:"model"`
}

// handleSend sends a prompt to the page's Hermes session, starting one when the page has none
// (or the body asks for a new one, or Hermes no longer has it), and answers Hermes's reply.
func (s *server) handleSend(w http.ResponseWriter, r *http.Request) {
	var body sendBody
	if !plugin.ReadJSON(w, r, &body, maxSendBody) {
		return
	}
	if msg := body.problem(); msg != "" {
		plugin.WriteError(w, http.StatusBadRequest, msg)
		return
	}
	cur, ok := s.read(w)
	if !ok {
		return
	}
	c, err := cur.connFor(s.http, body.Profile)
	if err != nil {
		plugin.WriteError(w, http.StatusBadRequest, err.Error())
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), sendTimeout)
	defer cancel()
	result, err := s.send(ctx, c, cur, body)
	if err != nil {
		plugin.WriteError(w, http.StatusBadGateway, err.Error())
		return
	}
	plugin.WriteJSON(w, http.StatusOK, result)
}

// send runs the prompt in the page's session on c, once more in a fresh session when Hermes says
// the saved one is gone.
func (s *server) send(ctx context.Context, c conn, cur saved, body sendBody) (sendResult, error) {
	key := sessionKey(body.Profile, strings.TrimSpace(body.Feature))
	t := turn{Message: body.Prompt, SystemMessage: answerInstructions, Provider: body.Provider, Model: body.Model}
	ses := cur.Sessions[key]
	fresh := body.NewSession || ses.ID == ""
	for {
		if fresh {
			var err error
			if ses, err = s.startSession(ctx, c, body, key); err != nil {
				return sendResult{}, err
			}
		}
		got, err := c.chat(ctx, ses.ID, t)
		if isStatus(err, http.StatusNotFound) && !fresh {
			fresh = true
			continue
		}
		if err != nil {
			return sendResult{}, err
		}
		return sendResult{
			Answer:       got.Message.Content,
			SessionID:    ses.ID,
			SessionTitle: ses.Title,
			Provider:     got.Runtime.Provider,
			Model:        got.Runtime.Model,
		}, nil
	}
}

// startSession starts a Hermes session for the page and saves it under key as the page's session.
func (s *server) startSession(ctx context.Context, c conn, body sendBody, key string) (session, error) {
	// Hermes keeps session titles unique, so each one says when it started.
	ses, err := c.createSession(ctx, sessionTitle(strings.TrimSpace(body.Feature), s.now()))
	if err != nil {
		return ses, err
	}
	var cur saved
	err = s.settings.Update(&cur, func() bool {
		if cur.Sessions == nil {
			cur.Sessions = map[string]session{}
		}
		cur.Sessions[key] = ses
		return true
	})
	if err != nil {
		return ses, &Error{Message: "Started a Hermes session but couldn't save it. Check that the backend can write to its settings folder."}
	}
	return ses, nil
}

// sessionTitle is the title of a session started for the page at now, such as
// "ServenUp · Bulk tagging · Dec 5 21:30:12".
func sessionTitle(feature string, now time.Time) string {
	return sessionPrefix + feature + " · " + now.Format("Jan 2 15:04:05")
}
