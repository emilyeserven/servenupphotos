package plugintest

import (
	"encoding/json"
	"sync"
)

// Settings stands in for plugin.SettingsStore: it keeps the plugin's settings
// in memory as JSON, the way the settings file would.
type Settings struct {
	mu sync.Mutex
	// Raw is the saved settings as JSON, or nil while none are saved. A test
	// may set it to start with saved settings.
	Raw []byte
}

// Read fills into with the saved settings, leaving it as it is when none are.
func (s *Settings) Read(into any) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	if s.Raw == nil {
		return nil
	}
	return json.Unmarshal(s.Raw, into)
}

// Update fills into with the saved settings, calls edit, and saves into when
// edit returns true.
func (s *Settings) Update(into any, edit func() bool) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	if s.Raw != nil {
		if err := json.Unmarshal(s.Raw, into); err != nil {
			return err
		}
	}
	if !edit() {
		return nil
	}
	b, err := json.Marshal(into)
	s.Raw = b
	return err
}
