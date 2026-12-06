package facepixelation

import (
	"image"
	"image/jpeg"
	"os"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

func TestDetectFacesOnAPlainPhotoFindsNone(t *testing.T) {
	faces, err := DetectFaces(image.NewRGBA(image.Rect(0, 0, 300, 200)))
	if err != nil {
		t.Fatal(err)
	}
	if len(faces) != 0 {
		t.Errorf("found %v on a blank photo", faces)
	}
}

// testdata/face.jpg is Pigo's own sample photo (github.com/esimov/pigo,
// testdata/sample.jpg, MIT): one person facing the camera.
func TestDetectFacesFindsTheFace(t *testing.T) {
	f, err := os.Open("testdata/face.jpg")
	if err != nil {
		t.Fatal(err)
	}
	defer f.Close() //nolint:errcheck // read-only
	img, err := jpeg.Decode(f)
	if err != nil {
		t.Fatal(err)
	}
	faces, err := DetectFaces(img)
	if err != nil {
		t.Fatal(err)
	}
	if len(faces) != 1 {
		t.Fatalf("found %v, want one face", faces)
	}
	face := faces[0]
	// The face is in the middle of the 320×400 photo.
	if cx, cy := face.X+face.Width/2, face.Y+face.Height/2; cx < 120 || cx > 200 || cy < 150 || cy > 250 {
		t.Errorf("face %+v isn't in the middle", face)
	}
	if face.Blocks != plugin.DefaultFaceBlocks {
		t.Errorf("blocks = %d, want %d", face.Blocks, plugin.DefaultFaceBlocks)
	}
}
