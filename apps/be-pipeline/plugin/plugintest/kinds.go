package plugintest

import (
	"encoding/json"
	"os"
	"path/filepath"
	"runtime"
	"slices"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// CheckKindListed fails t when scripts/data-kinds.json, which the "Combine
// photo data" workflow and `pnpm photos:local` read, doesn't list kind with
// the plugin ID id, so a plugin's own data kind is combined there too.
func CheckKindListed(t *testing.T, id string, kind plugin.DataKind) {
	t.Helper()
	_, here, _, _ := runtime.Caller(0)
	raw, err := os.ReadFile(filepath.Join(filepath.Dir(here), "../../../../scripts/data-kinds.json"))
	if err != nil {
		t.Fatal(err)
	}
	var kinds []struct{ Folder, All, Plugin string }
	if err := json.Unmarshal(raw, &kinds); err != nil {
		t.Fatal(err)
	}
	if !slices.Contains(kinds, struct{ Folder, All, Plugin string }{kind.Folder, kind.AllFile, id}) {
		t.Errorf("scripts/data-kinds.json doesn't list %s/%s for %s", kind.Folder, kind.AllFile, id)
	}
}
