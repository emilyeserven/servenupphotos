package storage

import (
	"bytes"
	"errors"
	"image"
	"image/jpeg"
	"strings"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/versions"
)

// portrait4x5 keeps the middle 4:5 of a w×h photo taller than that, at its
// own width.
func portrait4x5(w, h int) (versions.Part, int, int) {
	height := float64(w) * 5 / 4 / float64(h)
	return versions.Part{Y: (1 - height) / 2, Width: 1, Height: height}, w, w * 5 / 4
}

func jpegOf(t *testing.T, w, h int) []byte {
	t.Helper()
	var buf bytes.Buffer
	if err := jpeg.Encode(&buf, image.NewNRGBA(image.Rect(0, 0, w, h)), nil); err != nil {
		t.Fatal(err)
	}
	return buf.Bytes()
}

func TestCutOriginalCutsA3x4PortraitTo4x5(t *testing.T) {
	f := &fakeR2Gear{picture: jpegOf(t, 300, 400)}
	endpoint := f.start(t)
	got, err := cutOriginal(t.Context(), gearR2, endpoint, "photos/0123456789ab-lantern.jpg", "instagram", "lantern.json", 92, portrait4x5)
	if err != nil {
		t.Fatalf("cutOriginal() error = %v", err)
	}
	if !strings.HasPrefix(got.Key, "instagram/") || !strings.HasSuffix(got.Key, "-lantern.jpg") || got.URL != "https://cdn.example/"+got.Key {
		t.Errorf("image = %+v, want instagram/<hash>-lantern.jpg on the CDN", got)
	}
	img, format, err := image.Decode(bytes.NewReader(f.put))
	if err != nil || format != "jpeg" || img.Bounds().Dx() != 300 || img.Bounds().Dy() != 375 {
		t.Fatalf("put %s %v (%v), want a 300×375 JPEG", format, img.Bounds(), err)
	}
	if got.Width != 300 || got.Height != 375 {
		t.Errorf("size = %d×%d, want 300×375", got.Width, got.Height)
	}
}

func TestCutOriginalNeedsAPhotoKey(t *testing.T) {
	var uerr *UploadError
	_, err := cutOriginal(t.Context(), gearR2, "http://unused", "gear/a.png", "instagram", "a", 92, portrait4x5)
	if !errors.As(err, &uerr) {
		t.Errorf("error = %v, want an UploadError", err)
	}
}
