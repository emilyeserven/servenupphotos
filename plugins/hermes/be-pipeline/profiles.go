package hermes

import (
	"fmt"
	"net/http"
	"net/url"
	"regexp"
	"strings"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// maxProfiles is the most Hermes profiles the settings keep.
const maxProfiles = 20

// profileName is the shape of a Hermes profile's name, as `hermes profile create` takes it.
var profileName = regexp.MustCompile(`^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$`)

// profile is a Hermes profile (a Bot in Hermes Desktop's Bot Mode) the pipeline can send to. Hermes
// serves it at /p/<name>/ on the same address when gateway.multiplex_profiles is on, and only with
// the profile's own API_SERVER_KEY.
type profile struct {
	// Name is the profile's name, such as "photo-editor".
	Name string `json:"name"`
	// Key is API_SERVER_KEY from ~/.hermes/profiles/<name>/.env. It never leaves the backend.
	Key string `json:"key,omitempty"`
}

// publicProfile is what the page may learn about a saved profile.
type publicProfile struct {
	Name string              `json:"name"`
	Key  plugin.SecretStatus `json:"key"`
}

// publicProfiles is what the page may learn about the saved profiles, in their saved order.
func publicProfiles(list []profile) []publicProfile {
	out := make([]publicProfile, 0, len(list))
	for _, p := range list {
		out = append(out, publicProfile{Name: p.Name, Key: plugin.StatusOf(p.Key)})
	}
	return out
}

// profileBody is one profile in the body of PUT /hermes/profiles: a nil Key keeps the key saved for
// that name, and anything else replaces it.
type profileBody struct {
	Name string  `json:"name"`
	Key  *string `json:"key"`
}

// profilesBody is the body of PUT /hermes/profiles: the whole list, in the order the picker shows it.
type profilesBody struct {
	Profiles []profileBody `json:"profiles"`
}

// problem says what's wrong with the list, or "".
func (b profilesBody) problem() string {
	if len(b.Profiles) > maxProfiles {
		return fmt.Sprintf("Keep it to %d profiles.", maxProfiles)
	}
	seen := map[string]bool{}
	for _, p := range b.Profiles {
		name := strings.TrimSpace(p.Name)
		switch {
		case !profileName.MatchString(name):
			return "Write each profile's name as Hermes does, with letters, digits, - and _ only, such as photo-editor."
		case seen[name]:
			return fmt.Sprintf("%s is listed twice.", name)
		case name == "default":
			return "The default profile is the one the address and API key above reach, so leave it out of this list."
		}
		seen[name] = true
	}
	return ""
}

// apply is the body's list, with the key saved for a name kept where the body leaves it out.
func (b profilesBody) apply(cur []profile) []profile {
	keys := map[string]string{}
	for _, p := range cur {
		keys[p.Name] = p.Key
	}
	out := make([]profile, 0, len(b.Profiles))
	for _, p := range b.Profiles {
		name := strings.TrimSpace(p.Name)
		key := keys[name]
		if p.Key != nil {
			key = strings.TrimSpace(*p.Key)
		}
		out = append(out, profile{Name: name, Key: key})
	}
	return out
}

// handleSaveProfiles saves the list of Hermes profiles the picker offers, and answers the settings.
func (s *server) handleSaveProfiles(w http.ResponseWriter, r *http.Request) {
	var body profilesBody
	if !plugin.ReadJSON(w, r, &body, maxSettingsBody) {
		return
	}
	if msg := body.problem(); msg != "" {
		plugin.WriteError(w, http.StatusBadRequest, msg)
		return
	}
	var cur saved
	err := s.settings.Update(&cur, func() bool {
		cur.Profiles = body.apply(cur.Profiles)
		return true
	})
	if err != nil {
		plugin.WriteError(w, http.StatusInternalServerError, "Couldn't save the Hermes profiles. Check that the backend can write to its settings folder.")
		return
	}
	plugin.WriteJSON(w, http.StatusOK, public(cur))
}

// connFor is the Hermes API server of the named profile: the saved address and key for "", or
// /p/<name> on the saved address with the profile's own key.
func (s saved) connFor(client *http.Client, name string) (conn, error) {
	c := s.conn(client)
	if name == "" {
		if c.key == "" {
			return c, &Error{Message: "Save Hermes's API key in Settings → Hermes first."}
		}
		return c, nil
	}
	for _, p := range s.Profiles {
		if p.Name != name {
			continue
		}
		if p.Key == "" {
			return c, &Error{Message: fmt.Sprintf("Save the %s profile's API key in Settings → Hermes first: the API_SERVER_KEY in ~/.hermes/profiles/%s/.env.", name, name)}
		}
		c.base += "/p/" + url.PathEscape(name)
		c.key = p.Key
		return c, nil
	}
	return c, &Error{Message: fmt.Sprintf("Settings → Hermes has no profile called %s. Add it there, or pick another.", name)}
}

// sessionKey is the name a page's Hermes session is saved under: the page's name, after the
// profile's for a named profile, since each profile keeps its own sessions.
func sessionKey(profileName, feature string) string {
	if profileName == "" {
		return feature
	}
	return profileName + "/" + feature
}
