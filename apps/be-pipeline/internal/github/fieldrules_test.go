package github

import (
	"strings"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/exif"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// allOn says every plugin is on; allOff, none.
func allOn(plugin.Plugin) bool  { return true }
func allOff(plugin.Plugin) bool { return false }

const renameXT5 = `{"id":"x-t5","camera":"X-T5","name":"Fujifilm X-T5"}`

func TestApplyFieldRules(t *testing.T) {
	_, c := newMainRepo(t, map[string]string{dataRoot + "/camera-overrides/x-t5.json": renameXT5})
	s := exif.Sanitized{Camera: ref("X-T5"), ISO: ref(200)}
	on, err := c.ExifOverrides(t.Context(), placesGH, allOn)
	if err != nil {
		t.Fatalf("ExifOverrides() error = %v", err)
	}
	got := on.Apply(s)
	if *got.Camera != "Fujifilm X-T5" || *got.ISO != 200 || string(got.ExifOriginals["camera"]) != `"X-T5"` || len(got.ExifOriginals) != 1 {
		t.Errorf("Apply() = camera %v, originals %s", *got.Camera, got.ExifOriginals)
	}
	if other := on.Apply(exif.Sanitized{Camera: ref("Canon EOS 80D")}); *other.Camera != "Canon EOS 80D" || len(other.ExifOriginals) != 0 {
		t.Errorf("another camera = %v, %s", *other.Camera, other.ExifOriginals)
	}

	// While the plugin is off, a new photo keeps its EXIF values.
	off, _ := c.ExifOverrides(t.Context(), placesGH, allOff)
	if got := off.Apply(s); *got.Camera != "X-T5" || len(got.ExifOriginals) != 0 {
		t.Errorf("off: Apply() = camera %v, originals %s", *got.Camera, got.ExifOriginals)
	}
}

func TestReapplyFieldRules(t *testing.T) {
	photos := dataRoot + "/photos/"
	_, c := newMainRepo(t, map[string]string{
		dataRoot + "/camera-overrides/x-t5.json": renameXT5,
		// From before exifOriginals: gets the rule and the field.
		photos + "a.json": "{\n  \"camera\": \"X-T5\",\n  \"lens\": \"21.0 mm\"\n}\n",
		// Already overridden with an older name.
		photos + "b.json": "{\n  \"camera\": \"Fuji X-T5\",\n  \"lens\": \"XF35mmF1.4 R\",\n  \"exifOriginals\": {\"camera\": \"X-T5\"}\n}\n",
		// Another camera: unchanged.
		photos + "c.json": "{\n  \"camera\": \"Canon EOS 80D\"\n}\n",
	})
	preview, err := c.PreviewReapplyOverrides(t.Context(), placesGH, allOn)
	if err != nil {
		t.Fatalf("PreviewReapplyOverrides() error = %v", err)
	}
	if preview.PhotoFiles != 3 || len(preview.Files) != 2 || preview.Overrides != 1 {
		t.Fatalf("preview = %+v, want 2 of 3 files and 1 override", preview)
	}
	if preview.Files[0].Camera != "X-T5" || len(preview.Files[0].Changes) != 2 {
		t.Errorf("a.json changes = %+v, want camera and exifOriginals", preview.Files[0].Changes)
	}

	// While the plugin is off, what it already wrote stays: nothing changes.
	if off, err := c.PreviewReapplyOverrides(t.Context(), placesGH, allOff); err != nil || len(off.Files) != 0 || off.Overrides != 0 {
		t.Errorf("off: preview = %+v, %v; want no files", off, err)
	}

	if result, err := c.ReapplyOverrides(t.Context(), placesGH, allOn); err != nil || result.Files != 2 {
		t.Fatalf("ReapplyOverrides() = %+v, %v; want 2 files", result, err)
	}
	if b := staged(t, c, photos+"b.json"); !strings.Contains(b, `"camera": "Fujifilm X-T5"`) || !strings.Contains(b, `"lens": "XF35mmF1.4 R"`) {
		t.Errorf("b.json = %s", b)
	}
	if _, err := c.ReapplyOverrides(t.Context(), placesGH, allOn); err == nil {
		t.Error("ReapplyOverrides() again saved changes, want none")
	}
}

// A rule can go by the photo's own fields, its photo keys included: the
// stand-in Custom Lenses plugin names the lens of a photo whose customLens, in
// its lenses-photos file, is one of its lenses, and the EXIF lens is kept in
// exifOriginals.
func TestReapplyFieldRulesReadThePhoto(t *testing.T) {
	photos := dataRoot + "/photos/"
	_, c := newMainRepo(t, map[string]string{
		dataRoot + "/lenses/ttartisan-50.json": `{"id":"ttartisan-50","name":"TTArtisan 50mm"}`,
		dataRoot + "/lenses-photos/1.json":     `{"id":1,"customLens":"ttartisan-50"}`,
		photos + "a.json":                      "{\n  \"id\": 1,\n  \"camera\": \"X-T5\",\n  \"lens\": null\n}\n",
	})
	if _, err := c.ReapplyOverrides(t.Context(), placesGH, allOn); err != nil {
		t.Fatalf("ReapplyOverrides() error = %v", err)
	}
	a := staged(t, c, photos+"a.json")
	for _, want := range []string{`"lens": "TTArtisan 50mm"`, `"exifOriginals": {`, `"lens": null`} {
		if !strings.Contains(a, want) {
			t.Errorf("a.json = %s, want %s", a, want)
		}
	}
}
