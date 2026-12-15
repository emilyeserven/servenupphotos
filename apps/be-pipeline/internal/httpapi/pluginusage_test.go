package httpapi

import (
	"encoding/json"
	"os"
	"path/filepath"
	"reflect"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/github"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

func TestUsageSources(t *testing.T) {
	folders, fields := usageSources([]plugin.Plugin{
		{ID: "trips", DataKinds: []plugin.DataKind{{Folder: "trips"}, {Folder: "trips-lines"}}},
		{ID: "albums", DataFolders: []string{"albums"}},
		{ID: "site-spotlight", PhotoFields: []string{"spotlightZones", "spotlightFocus"}},
		{ID: "also-albums", DataFolders: []string{"albums"}, PhotoFields: []string{"spotlightZones"}},
		{ID: "grid"},
	})
	if want := []string{"albums", "trips", "trips-lines"}; !reflect.DeepEqual(folders, want) {
		t.Errorf("folders = %v, want %v", folders, want)
	}
	if want := []string{"spotlightFocus", "spotlightZones"}; !reflect.DeepEqual(fields, want) {
		t.Errorf("fields = %v, want %v", fields, want)
	}
}

func TestUsageOf(t *testing.T) {
	store := settings.NewStore(filepath.Join(t.TempDir(), "settings.json"))
	if err := store.UpdatePluginSettings("hermes", func(json.RawMessage) (json.RawMessage, bool, error) {
		return json.RawMessage(`{"url":"http://localhost"}`), true, nil
	}); err != nil {
		t.Fatal(err)
	}
	if err := store.UpdatePluginSettings("printing", func(json.RawMessage) (json.RawMessage, bool, error) {
		return json.RawMessage(`{}`), true, nil
	}); err != nil {
		t.Fatal(err)
	}
	queue := filepath.Join(store.Dir(), "plugins", "post-to-instagram")
	if err := os.MkdirAll(queue, 0o700); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(queue, "queue.json"), []byte("[]"), 0o600); err != nil {
		t.Fatal(err)
	}
	counts := github.DataCounts{
		Files:  map[string]int{"trips": 3, "trips-lines": 2, "albums": 0},
		Photos: map[string]int{"spotlightZones": 2, "spotlightFocus": 1},
	}
	for _, tt := range []struct {
		p    plugin.Plugin
		want pluginUsage
	}{
		{plugin.Plugin{ID: "trips", DataKinds: []plugin.DataKind{{Folder: "trips"}, {Folder: "trips-lines"}}}, pluginUsage{ID: "trips", KeepsData: true, Files: 5}},
		{plugin.Plugin{ID: "albums", DataFolders: []string{"albums"}}, pluginUsage{ID: "albums", KeepsData: true}},
		{plugin.Plugin{ID: "site-spotlight", PhotoFields: []string{"spotlightZones", "spotlightFocus"}}, pluginUsage{ID: "site-spotlight", KeepsData: true, Photos: 2}},
		{plugin.Plugin{ID: "hermes"}, pluginUsage{ID: "hermes", Settings: true}},
		// Settings saved as an empty object hold nothing.
		{plugin.Plugin{ID: "printing"}, pluginUsage{ID: "printing"}},
		{plugin.Plugin{ID: "post-to-instagram"}, pluginUsage{ID: "post-to-instagram", LocalFiles: 1}},
		{plugin.Plugin{ID: "grid"}, pluginUsage{ID: "grid"}},
	} {
		if got := usageOf(store, tt.p, counts); got != tt.want {
			t.Errorf("usageOf(%s) = %+v, want %+v", tt.p.ID, got, tt.want)
		}
	}
}
