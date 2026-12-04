package posttoinstagram

import (
	"encoding/json"
	"os"
	"sync"
)

// memSettings is a plugin.SettingsStore kept in memory, for tests.
type memSettings struct {
	mu  sync.Mutex
	raw []byte
}

func (m *memSettings) Read(into any) error {
	m.mu.Lock()
	defer m.mu.Unlock()
	if m.raw == nil {
		return nil
	}
	return json.Unmarshal(m.raw, into)
}

func (m *memSettings) Update(into any, edit func() bool) error {
	m.mu.Lock()
	defer m.mu.Unlock()
	if m.raw != nil {
		if err := json.Unmarshal(m.raw, into); err != nil {
			return err
		}
	}
	if !edit() {
		return nil
	}
	b, err := json.Marshal(into)
	m.raw = b
	return err
}

func writeFile(path, text string) error { return os.WriteFile(path, []byte(text), 0o600) }

func exists(path string) bool {
	_, err := os.Stat(path)
	return err == nil
}
