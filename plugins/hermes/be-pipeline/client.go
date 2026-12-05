package hermes

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"strings"
)

// maxAnswer is the largest answer read from Hermes: a model list or a long reply.
const maxAnswer = 16 << 20

// Error is a request to Hermes that failed, with a message the page can show.
type Error struct {
	// Status is Hermes's HTTP status, or 0 when Hermes couldn't be reached.
	Status  int
	Message string
}

func (e *Error) Error() string { return e.Message }

// isStatus reports whether err is a Hermes answer with status.
func isStatus(err error, status int) bool {
	var e *Error
	return errors.As(err, &e) && e.Status == status
}

// conn is one Hermes API server: its address and API key.
type conn struct {
	http *http.Client
	// base is the API server's address with no path, such as "http://127.0.0.1:8642".
	base string
	key  string
}

// call sends one request to Hermes with the API key and decodes its JSON answer into out.
func (c conn) call(ctx context.Context, method, path string, body, out any) error {
	var reader io.Reader
	if body != nil {
		b, err := json.Marshal(body)
		if err != nil {
			return err
		}
		reader = bytes.NewReader(b)
	}
	req, err := http.NewRequestWithContext(ctx, method, c.base+path, reader)
	if err != nil {
		return &Error{Message: "The Hermes address isn't a valid URL. Fix it in Settings → Hermes."}
	}
	req.Header.Set("Authorization", "Bearer "+c.key)
	if body != nil {
		req.Header.Set("Content-Type", "application/json")
	}
	res, err := c.http.Do(req)
	if err != nil {
		return &Error{Message: unreachable(c.base, err)}
	}
	defer func() { _ = res.Body.Close() }()
	raw, err := io.ReadAll(io.LimitReader(res.Body, maxAnswer))
	if err != nil {
		return &Error{Message: "Hermes stopped answering partway through. Try again."}
	}
	if res.StatusCode >= 300 {
		return &Error{Status: res.StatusCode, Message: refusal(res.StatusCode, raw)}
	}
	if err := json.Unmarshal(raw, out); err != nil {
		return &Error{Message: "Hermes answered with something that isn't JSON. Check that the address is Hermes's API server."}
	}
	return nil
}

// unreachable says why Hermes couldn't be reached at base, and how to fix it.
func unreachable(base string, err error) string {
	if errors.Is(err, context.DeadlineExceeded) {
		return "Hermes didn't answer in time."
	}
	return fmt.Sprintf("Couldn't reach Hermes at %s. Check that `hermes gateway` is running with API_SERVER_ENABLED=true, and that the address in Settings → Hermes is right.", base)
}

// refusal is the message for a Hermes answer with an error status, from its JSON when it has one.
func refusal(status int, raw []byte) string {
	if status == http.StatusUnauthorized || status == http.StatusForbidden {
		return "Hermes refused the API key. Save the API_SERVER_KEY from ~/.hermes/.env in Settings → Hermes."
	}
	if msg := errorMessage(raw); msg != "" {
		return fmt.Sprintf("Hermes said: %s (HTTP %d)", msg, status)
	}
	return fmt.Sprintf("Hermes answered HTTP %d.", status)
}

// errorMessage reads the message out of a Hermes error answer, which is OpenAI's
// {"error": {"message": …}}, {"error": "…"} or {"message": "…"}; "" when there's none.
func errorMessage(raw []byte) string {
	var body struct {
		Error   json.RawMessage `json:"error"`
		Message string          `json:"message"`
	}
	if json.Unmarshal(raw, &body) != nil {
		return ""
	}
	var nested struct {
		Message string `json:"message"`
	}
	if json.Unmarshal(body.Error, &nested) == nil && nested.Message != "" {
		return nested.Message
	}
	var text string
	if json.Unmarshal(body.Error, &text) == nil && text != "" {
		return text
	}
	return body.Message
}

// Skill is one skill Hermes can load, as GET /v1/skills lists it.
type Skill struct {
	Name string `json:"name"`
}

// skills lists the skills Hermes can load. Hermes answers OpenAI's list shape,
// {"object": "list", "data": [...]}; a bare array, as its docs show, works too.
func (c conn) skills(ctx context.Context) ([]Skill, error) {
	var raw json.RawMessage
	if err := c.call(ctx, http.MethodGet, "/v1/skills", nil, &raw); err != nil {
		return nil, err
	}
	var list struct {
		Data []Skill `json:"data"`
	}
	if json.Unmarshal(raw, &list) == nil {
		return list.Data, nil
	}
	var bare []Skill
	if json.Unmarshal(raw, &bare) == nil {
		return bare, nil
	}
	return nil, &Error{Message: "Hermes's skills list wasn't in the shape the pipeline reads."}
}

// modelOptions is the part of Hermes's GET /api/model/options that the model picker reads: the
// providers signed in on Hermes and their models, and which one Hermes uses by default.
type modelOptions struct {
	Providers []struct {
		Slug          string            `json:"slug"`
		Name          string            `json:"name"`
		Authenticated *bool             `json:"authenticated"`
		Models        []json.RawMessage `json:"models"`
	} `json:"providers"`
	Model    string `json:"model"`
	Provider string `json:"provider"`
}

// models asks Hermes for its model picker's list.
func (c conn) models(ctx context.Context) (modelOptions, error) {
	var out modelOptions
	err := c.call(ctx, http.MethodGet, "/api/model/options", nil, &out)
	return out, err
}

// session is a Hermes session as the Sessions API answers it.
type session struct {
	ID    string `json:"id"`
	Title string `json:"title"`
}

// createSession starts an empty Hermes session called title, listed in Hermes's dashboard.
func (c conn) createSession(ctx context.Context, title string) (session, error) {
	var out struct {
		Session session `json:"session"`
	}
	body := map[string]string{"title": title}
	if err := c.call(ctx, http.MethodPost, "/api/sessions", body, &out); err != nil {
		return session{}, err
	}
	if out.Session.ID == "" {
		return session{}, &Error{Message: "Hermes didn't say which session it started."}
	}
	if out.Session.Title == "" {
		out.Session.Title = title
	}
	return out.Session, nil
}

// turn is one prompt sent to a Hermes session, as POST /api/sessions/{id}/chat takes it.
type turn struct {
	Message string `json:"message"`
	// SystemMessage is added on top of Hermes's own system prompt for this turn only.
	SystemMessage string `json:"system_message,omitempty"`
	// Provider and Model pick the model for this turn; empty leaves Hermes's own choice.
	Provider string `json:"provider,omitempty"`
	Model    string `json:"model,omitempty"`
}

// reply is Hermes's answer to one turn.
type reply struct {
	Status  string `json:"status"`
	Message struct {
		Content string `json:"content"`
	} `json:"message"`
	// Runtime says which provider and model answered; other keys are left out.
	Runtime struct {
		Provider string `json:"provider"`
		Model    string `json:"model"`
	} `json:"runtime"`
}

// chat runs one agent turn in the session with id and answers Hermes's reply.
func (c conn) chat(ctx context.Context, id string, t turn) (reply, error) {
	var out reply
	err := c.call(ctx, http.MethodPost, "/api/sessions/"+id+"/chat", t, &out)
	if err != nil {
		return out, err
	}
	switch strings.ToLower(out.Status) {
	case "failed", "error":
		return out, &Error{Message: "Hermes couldn't finish the answer: " + orText(out.Message.Content, "it gave no reason.")}
	case "cancelled":
		return out, &Error{Message: "The turn was cancelled in Hermes before it finished."}
	}
	return out, nil
}

// orText is text, or fallback when text is blank.
func orText(text, fallback string) string {
	if strings.TrimSpace(text) == "" {
		return fallback
	}
	return text
}
