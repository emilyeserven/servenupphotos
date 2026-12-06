// Package settings persists the pipeline's integration settings (Cloudflare R2,
// GitHub, and each plugin's own) to a JSON file. Secret fields are write-only: they can be set,
// replaced, or cleared, but the store only ever hands back whether one is set
// and its last four characters.
package settings

import (
	"encoding/json"
	"errors"
	"fmt"
	"io/fs"
	"os"
	"path/filepath"
	"sync"
)

// R2 holds Cloudflare R2 bucket settings. SecretAccessKey is a secret.
type R2 struct {
	AccountID       string `json:"accountId"`
	AccessKeyID     string `json:"accessKeyId"`
	SecretAccessKey string `json:"secretAccessKey"`
	Bucket          string `json:"bucket"`
	PublicURL       string `json:"publicUrl"`
}

// GitHub holds the repository that photo JSON is written to. Token is a secret.
type GitHub struct {
	Repo   string `json:"repo"`
	Branch string `json:"branch"`
	Folder string `json:"folder"`
	Token  string `json:"token"`
	// IncludeUntitled puts photos without a title in ALLPHOTOS.json too. Off,
	// the default, keeps them as drafts: saved in their own files, but left
	// out of ALLPHOTOS.json, so the portfolio doesn't show them.
	IncludeUntitled bool `json:"includeUntitled"`
}

// LLM is the switch for every LLM feature in the pipeline and its plugins:
// the prompts to copy, the boxes that read an LLM's answer, and the plugins
// that talk to an LLM themselves, such as Hermes.
type LLM struct {
	// Off turns every LLM feature off. The zero value keeps them on, so a
	// settings file saved before the switch existed changes nothing.
	Off bool `json:"off,omitempty"`
}

// legacyInstagramPlugin is the plugin that took over the Instagram token
// kept under "instagram" before plugins existed.
const legacyInstagramPlugin = "post-to-instagram"

// Settings is everything the store persists.
type Settings struct {
	R2     R2     `json:"r2"`
	GitHub GitHub `json:"github"`
	// LLM is whether the LLM features are on (Settings → LLM features).
	LLM LLM `json:"llm"`
	// LegacyInstagram is the Instagram token saved before the Post Directly
	// to Instagram plugin kept its own settings. load moves it there.
	LegacyInstagram json.RawMessage `json:"instagram,omitempty"`
	// PluginSettings is each plugin's own settings, by plugin ID, as the
	// plugin saves them (see plugin.SettingsStore).
	PluginSettings map[string]json.RawMessage `json:"pluginSettings,omitempty"`
	// Plugins is each plugin's switch on the Plugins settings page, by
	// plugin ID. A plugin missing here has never been switched, so it's on
	// only if it's on by default.
	Plugins map[string]bool `json:"plugins,omitempty"`
}

// SecretStatus is the only view of a secret that ever leaves the store.
type SecretStatus struct {
	Set   bool   `json:"set"`
	Last4 string `json:"last4,omitempty"`
}

// PublicR2 is R2 with its secret replaced by a SecretStatus.
type PublicR2 struct {
	AccountID       string       `json:"accountId"`
	AccessKeyID     string       `json:"accessKeyId"`
	SecretAccessKey SecretStatus `json:"secretAccessKey"`
	Bucket          string       `json:"bucket"`
	PublicURL       string       `json:"publicUrl"`
}

// PublicGitHub is GitHub with its secret replaced by a SecretStatus.
type PublicGitHub struct {
	Repo            string       `json:"repo"`
	Branch          string       `json:"branch"`
	Folder          string       `json:"folder"`
	Token           SecretStatus `json:"token"`
	IncludeUntitled bool         `json:"includeUntitled"`
}

// PublicLLM is the LLM switch as the pages read it.
type PublicLLM struct {
	// Enabled is whether the LLM features are on.
	Enabled bool `json:"enabled"`
}

// Public is the client-safe view of Settings.
type Public struct {
	R2     PublicR2     `json:"r2"`
	GitHub PublicGitHub `json:"github"`
	LLM    PublicLLM    `json:"llm"`
}

// LLMUpdate flips the LLM switch. A nil Enabled keeps it as it is.
type LLMUpdate struct {
	Enabled *bool `json:"enabled"`
}

// R2Update replaces the R2 settings. A nil SecretAccessKey keeps the stored
// secret, an empty one clears it, and anything else replaces it.
type R2Update struct {
	AccountID       string  `json:"accountId"`
	AccessKeyID     string  `json:"accessKeyId"`
	SecretAccessKey *string `json:"secretAccessKey"`
	Bucket          string  `json:"bucket"`
	PublicURL       string  `json:"publicUrl"`
}

// GitHubUpdate replaces the GitHub settings, with Token following the same
// keep / clear / replace rules as R2Update.SecretAccessKey. A nil
// IncludeUntitled keeps the stored choice.
type GitHubUpdate struct {
	Repo            string  `json:"repo"`
	Branch          string  `json:"branch"`
	Folder          string  `json:"folder"`
	Token           *string `json:"token"`
	IncludeUntitled *bool   `json:"includeUntitled"`
}

// Store reads and writes Settings at a file path.
type Store struct {
	path string
	mu   sync.Mutex
}

// NewStore returns a Store backed by the file at path. The file and its
// directory are created on the first write.
func NewStore(path string) *Store {
	return &Store{path: path}
}

// Dir is the folder the settings file is in, where other local state, such
// as the changes waiting for Commit, is kept next to it.
func (s *Store) Dir() string {
	return filepath.Dir(s.path)
}

// Get returns the client-safe view of the stored settings.
func (s *Store) Get() (Public, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	cur, err := s.load()
	if err != nil {
		return Public{}, err
	}
	return cur.public(), nil
}

// UpdateR2 replaces the R2 settings and returns the new client-safe view.
func (s *Store) UpdateR2(u R2Update) (Public, error) {
	return s.update(func(cur *Settings) {
		cur.R2 = u.apply(cur.R2)
	})
}

// R2 returns the stored R2 settings, secret included, for talking to R2.
func (s *Store) R2() (R2, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	cur, err := s.load()
	return cur.R2, err
}

// ResolveR2 returns the R2 settings an update would produce, using the stored
// secret when the update keeps it, without saving anything.
func (s *Store) ResolveR2(u R2Update) (R2, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	cur, err := s.load()
	if err != nil {
		return R2{}, err
	}
	return u.apply(cur.R2), nil
}

// UpdateGitHub replaces the GitHub settings and returns the new client-safe view.
func (s *Store) UpdateGitHub(u GitHubUpdate) (Public, error) {
	return s.update(func(cur *Settings) {
		cur.GitHub = u.apply(cur.GitHub)
	})
}

// ResolveGitHub returns the GitHub settings an update would produce, using the
// stored token when the update keeps it, without saving anything.
func (s *Store) ResolveGitHub(u GitHubUpdate) (GitHub, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	cur, err := s.load()
	if err != nil {
		return GitHub{}, err
	}
	return u.apply(cur.GitHub), nil
}

// GitHub returns the stored GitHub settings, token included, for talking to
// GitHub.
func (s *Store) GitHub() (GitHub, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	cur, err := s.load()
	return cur.GitHub, err
}

// UpdateLLM turns the LLM features on or off and returns the new
// client-safe view.
func (s *Store) UpdateLLM(u LLMUpdate) (Public, error) {
	return s.update(func(cur *Settings) {
		if u.Enabled != nil {
			cur.LLM.Off = !*u.Enabled
		}
	})
}

// LLMOn reports whether the LLM features are on, which they are until
// they're switched off.
func (s *Store) LLMOn() (bool, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	cur, err := s.load()
	return !cur.LLM.Off, err
}

// PluginSettings is the plugin's own saved settings, or nil when it has
// none yet.
func (s *Store) PluginSettings(id string) (json.RawMessage, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	cur, err := s.load()
	return cur.PluginSettings[id], err
}

// UpdatePluginSettings hands edit the plugin's saved settings (nil when it
// has none) and saves what edit returns when it also returns true, while no
// one else can change the file.
func (s *Store) UpdatePluginSettings(id string, edit func(json.RawMessage) (json.RawMessage, bool, error)) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	cur, err := s.load()
	if err != nil {
		return err
	}
	next, save, err := edit(cur.PluginSettings[id])
	if err != nil || !save {
		return err
	}
	if cur.PluginSettings == nil {
		cur.PluginSettings = map[string]json.RawMessage{}
	}
	cur.PluginSettings[id] = next
	return s.save(cur)
}

// PluginOn reports whether the plugin with this ID is switched on, or
// byDefault when its switch has never been flipped.
func (s *Store) PluginOn(id string, byDefault bool) (bool, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	cur, err := s.load()
	if err != nil {
		return false, err
	}
	on, ok := cur.Plugins[id]
	if !ok {
		return byDefault, nil
	}
	return on, nil
}

// SetPlugin flips the switch of the plugin with this ID.
func (s *Store) SetPlugin(id string, on bool) error {
	_, err := s.update(func(cur *Settings) {
		if cur.Plugins == nil {
			cur.Plugins = map[string]bool{}
		}
		cur.Plugins[id] = on
	})
	return err
}

func (s *Store) update(apply func(*Settings)) (Public, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	cur, err := s.load()
	if err != nil {
		return Public{}, err
	}
	apply(&cur)
	if err := s.save(cur); err != nil {
		return Public{}, err
	}
	return cur.public(), nil
}

func (s *Store) load() (Settings, error) {
	var cur Settings
	b, err := os.ReadFile(s.path)
	if errors.Is(err, fs.ErrNotExist) {
		return cur, nil
	}
	if err != nil {
		return cur, fmt.Errorf("read settings: %w", err)
	}
	if err := json.Unmarshal(b, &cur); err != nil {
		return cur, fmt.Errorf("parse settings: %w", err)
	}
	cur.moveLegacyInstagram()
	return cur, nil
}

// save writes to a temp file and renames it over the old one, so a crash
// mid-write never leaves a truncated settings file. The file is owner-only
// because it holds secrets.
func (s *Store) save(cur Settings) error {
	dir := filepath.Dir(s.path)
	if err := os.MkdirAll(dir, 0o700); err != nil {
		return fmt.Errorf("create settings dir: %w", err)
	}
	b, err := json.MarshalIndent(cur, "", "  ")
	if err != nil {
		return fmt.Errorf("encode settings: %w", err)
	}
	tmp, err := os.CreateTemp(dir, ".settings-*.json")
	if err != nil {
		return fmt.Errorf("create temp settings: %w", err)
	}
	defer os.Remove(tmp.Name()) //nolint:errcheck // no-op after a successful rename
	if _, err := tmp.Write(b); err != nil {
		tmp.Close() //nolint:errcheck,gosec // already failing
		return fmt.Errorf("write settings: %w", err)
	}
	if err := tmp.Close(); err != nil {
		return fmt.Errorf("write settings: %w", err)
	}
	if err := os.Rename(tmp.Name(), s.path); err != nil {
		return fmt.Errorf("replace settings: %w", err)
	}
	return nil
}

// moveLegacyInstagram moves the Instagram token saved before plugins
// existed ({"token", "tokenSavedAt"}, the same shape) to the Post Directly
// to Instagram plugin's settings, unless it has its own already. The next
// save writes the file without it.
func (cur *Settings) moveLegacyInstagram() {
	legacy := cur.LegacyInstagram
	cur.LegacyInstagram = nil
	if len(legacy) == 0 || string(legacy) == "null" || cur.PluginSettings[legacyInstagramPlugin] != nil {
		return
	}
	if cur.PluginSettings == nil {
		cur.PluginSettings = map[string]json.RawMessage{}
	}
	cur.PluginSettings[legacyInstagramPlugin] = legacy
}

func (cur Settings) public() Public {
	return Public{
		R2: PublicR2{
			AccountID:       cur.R2.AccountID,
			AccessKeyID:     cur.R2.AccessKeyID,
			SecretAccessKey: status(cur.R2.SecretAccessKey),
			Bucket:          cur.R2.Bucket,
			PublicURL:       cur.R2.PublicURL,
		},
		GitHub: PublicGitHub{
			Repo:   cur.GitHub.Repo,
			Branch: cur.GitHub.Branch,
			Folder: cur.GitHub.Folder,
			Token:  status(cur.GitHub.Token),

			IncludeUntitled: cur.GitHub.IncludeUntitled,
		},
		LLM: PublicLLM{Enabled: !cur.LLM.Off},
	}
}

func applySecret(stored string, next *string) string {
	if next == nil {
		return stored
	}
	return *next
}

// status reports whether a secret is set and, for secrets long enough that it
// gives little away, its last four characters.
func status(secret string) SecretStatus {
	if secret == "" {
		return SecretStatus{}
	}
	if len(secret) < 12 {
		return SecretStatus{Set: true}
	}
	return SecretStatus{Set: true, Last4: secret[len(secret)-4:]}
}

func (u R2Update) apply(cur R2) R2 {
	return R2{
		AccountID:       u.AccountID,
		AccessKeyID:     u.AccessKeyID,
		SecretAccessKey: applySecret(cur.SecretAccessKey, u.SecretAccessKey),
		Bucket:          u.Bucket,
		PublicURL:       u.PublicURL,
	}
}

func (u GitHubUpdate) apply(cur GitHub) GitHub {
	return GitHub{
		Repo:   u.Repo,
		Branch: u.Branch,
		Folder: u.Folder,
		Token:  applySecret(cur.Token, u.Token),

		IncludeUntitled: applyBool(cur.IncludeUntitled, u.IncludeUntitled),
	}
}

func applyBool(stored bool, next *bool) bool {
	if next == nil {
		return stored
	}
	return *next
}
