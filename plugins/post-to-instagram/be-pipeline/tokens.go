package posttoinstagram

import (
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// Token is the plugin's settings: the access token it posts with, from the
// Meta App Dashboard. Token is a secret, so it never leaves the backend.
type Token struct {
	Token string `json:"token"`
	// TokenSavedAt is when Token was saved or last refreshed, RFC 3339. A
	// token lasts 60 days from then, so the scheduler refreshes it well
	// before.
	TokenSavedAt string `json:"tokenSavedAt,omitempty"`
}

// Tokens reads and saves the plugin's token in the settings file.
type Tokens struct {
	Settings plugin.SettingsStore
}

// Get is the saved token, empty when none is saved.
func (t Tokens) Get() (Token, error) {
	var cur Token
	err := t.Settings.Read(&cur)
	return cur, err
}

// Set saves token as just saved at now, or clears it when it's "".
func (t Tokens) Set(token string, now time.Time) (Token, error) {
	var cur Token
	err := t.Settings.Update(&cur, func() bool {
		if token == cur.Token {
			return false
		}
		cur = Token{}
		if token != "" {
			cur = Token{Token: token, TokenSavedAt: now.UTC().Format(time.RFC3339)}
		}
		return true
	})
	return cur, err
}

// Refresh swaps the saved token for a refreshed one, unless it was replaced
// while the refresh ran (old is no longer the saved token), so a token typed
// in Settings is never overwritten.
func (t Tokens) Refresh(old, refreshed string, at time.Time) error {
	var cur Token
	return t.Settings.Update(&cur, func() bool {
		if cur.Token != old {
			return false
		}
		cur = Token{Token: refreshed, TokenSavedAt: at.UTC().Format(time.RFC3339)}
		return true
	})
}
