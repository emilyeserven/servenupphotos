package settings

import (
	"encoding/json"
	"os"
	"path/filepath"
	"testing"
)

func TestLegacyInstagramTokenMovesToItsPlugin(t *testing.T) {
	path := filepath.Join(t.TempDir(), "settings.json")
	if err := os.WriteFile(path, []byte(`{"instagram":{"token":"abc","tokenSavedAt":"2026-11-01T00:00:00Z"}}`), 0o600); err != nil {
		t.Fatal(err)
	}
	s := NewStore(path)
	raw, err := s.PluginSettings("post-to-instagram")
	if err != nil {
		t.Fatal(err)
	}
	var got struct{ Token, TokenSavedAt string }
	if err := json.Unmarshal(raw, &got); err != nil || got.Token != "abc" || got.TokenSavedAt != "2026-11-01T00:00:00Z" {
		t.Fatalf("plugin settings = %s (%v), want the legacy token", raw, err)
	}

	// The next save writes it under the plugin only.
	if err := s.SetPlugin("post-to-instagram", true); err != nil {
		t.Fatal(err)
	}
	b, _ := os.ReadFile(path) //nolint:gosec // the test's own temporary file
	var file map[string]json.RawMessage
	_ = json.Unmarshal(b, &file)
	if _, ok := file["instagram"]; ok {
		t.Errorf("settings file still has the legacy token: %s", b)
	}
}

func TestUpdatePluginSettingsSavesOnlyWhenAsked(t *testing.T) {
	s := NewStore(filepath.Join(t.TempDir(), "settings.json"))
	keep := func(json.RawMessage) (json.RawMessage, bool, error) { return json.RawMessage(`{"a":1}`), false, nil }
	if err := s.UpdatePluginSettings("demo", keep); err != nil {
		t.Fatal(err)
	}
	if raw, _ := s.PluginSettings("demo"); raw != nil {
		t.Fatalf("saved %s without being asked", raw)
	}
	save := func(json.RawMessage) (json.RawMessage, bool, error) { return json.RawMessage(`{"a":2}`), true, nil }
	if err := s.UpdatePluginSettings("demo", save); err != nil {
		t.Fatal(err)
	}
	raw, _ := s.PluginSettings("demo")
	var got struct{ A int }
	if err := json.Unmarshal(raw, &got); err != nil || got.A != 2 {
		t.Fatalf("plugin settings = %s (%v), want a = 2", raw, err)
	}
}

func TestLLMFeaturesAreOnUntilSwitchedOff(t *testing.T) {
	s := NewStore(filepath.Join(t.TempDir(), "settings.json"))
	if on, err := s.LLMOn(); err != nil || !on {
		t.Fatalf("LLMOn() = %v, %v before any save, want on", on, err)
	}
	off := false
	pub, err := s.UpdateLLM(LLMUpdate{Enabled: &off})
	if err != nil || pub.LLM.Enabled {
		t.Fatalf("UpdateLLM(off) = %+v, %v, want off", pub.LLM, err)
	}
	// An update without the switch keeps it as it is.
	if pub, _ := s.UpdateLLM(LLMUpdate{}); pub.LLM.Enabled {
		t.Fatal("an update without enabled turned the LLM features back on")
	}
	if on, _ := s.LLMOn(); on {
		t.Fatal("LLMOn() = true after switching off")
	}
}
