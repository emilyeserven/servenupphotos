package httpapi

import (
	"bytes"
	"context"
	"errors"
	"image"
	"image/jpeg"
	"io"
	"net/http"
	"strings"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/storage"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/versions"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// failureStatus is err's status as a plugin answers it, or 0 when err isn't
// a *plugin.Failure.
func failureStatus(err error) int {
	var f *plugin.Failure
	if errors.As(err, &f) {
		return f.Status
	}
	return 0
}

func TestOriginalImage(t *testing.T) {
	var photo bytes.Buffer
	if err := jpeg.Encode(&photo, image.NewRGBA(image.Rect(0, 0, 40, 30)), nil); err != nil {
		t.Fatal(err)
	}
	tests := []struct {
		name   string
		jpeg   string
		getErr error
		status int
	}{
		{"read", photo.String(), nil, 0},
		{"not a JPEG", "nope", nil, http.StatusUnprocessableEntity},
		{"gone", "", &storage.GetError{Message: "That photo isn't in the bucket.", NotFound: true}, http.StatusNotFound},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			get := func(context.Context, settings.R2, string) (io.ReadCloser, error) {
				if tt.getErr != nil {
					return nil, tt.getErr
				}
				return io.NopCloser(strings.NewReader(tt.jpeg)), nil
			}
			img, err := originalImage(t.Context(), settings.R2{}, "photos/k.jpg", get)
			if got := failureStatus(err); got != tt.status {
				t.Fatalf("status = %d (%v), want %d", got, err, tt.status)
			}
			if err == nil && img.Bounds().Dx() != 40 {
				t.Errorf("read a %v photo", img.Bounds())
			}
		})
	}
}

func TestSavedFacesAnswersR2Failures(t *testing.T) {
	saved := versions.Faces{{X: 1, Y: 2, Width: 30, Height: 40, Blocks: 8}}
	tests := []struct {
		name   string
		faces  versions.Faces
		err    error
		status int
	}{
		{"saved", saved, nil, 0},
		{"not a pipeline photo", nil, &storage.UploadError{Message: "Only photos", NotFound: true}, http.StatusNotFound},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			read := func(context.Context, settings.R2, string) (versions.Faces, error) { return tt.faces, tt.err }
			faces, err := savedFaces(t.Context(), settings.R2{}, "photos/k.jpg", read)
			if got := failureStatus(err); got != tt.status {
				t.Fatalf("status = %d (%v), want %d", got, err, tt.status)
			}
			if len(faces) != len(tt.faces) {
				t.Errorf("faces = %v, want %v", faces, tt.faces)
			}
		})
	}
	other := errors.New("disk on fire")
	if _, err := savedFaces(t.Context(), settings.R2{}, "k", func(context.Context, settings.R2, string) (versions.Faces, error) { return nil, other }); !errors.Is(err, other) {
		t.Errorf("err = %v, want it passed on", err)
	}
}
