package places

import (
	"encoding/json"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin/plugintest"
)

// TestKindIsInTheScriptsList keeps PhotosKind and its entry in scripts/data-kinds.json, which the
// "Combine photo data" workflow and `pnpm photos:local` read, the same.
func TestKindIsInTheScriptsList(t *testing.T) {
	plugintest.CheckKindListed(t, ID, PhotosKind)
}

// TestDeletingAPhotoRemovesOnlyItsPlaces checks that a photo's places file goes with the photo,
// and every other photo's stays.
func TestDeletingAPhotoRemovesOnlyItsPlaces(t *testing.T) {
	entry := json.RawMessage(`{"id":7,"places":[{"relation":"in","id":"seoul-station"}]}`)
	if cleaned, changed := PhotosKind.WithoutPhoto(entry, plugin.DeletedPhoto{ID: 7}); !changed || cleaned != nil {
		t.Errorf("WithoutPhoto(photo 7) = %v, %v, want the file removed", cleaned, changed)
	}
	if _, changed := PhotosKind.WithoutPhoto(entry, plugin.DeletedPhoto{ID: 8}); changed {
		t.Error("WithoutPhoto(photo 8) changed photo 7's places, want them left as they are")
	}
}
