package facepixelation

import (
	"context"
	"errors"
	"image"
	"net/http"
	"strings"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin/plugintest"
)

// photos stands in for the host's plugin.Photos: Original answers a 40×30
// photo or err, SavedFaces answers saved or err.
type photos struct {
	plugin.Photos
	saved plugin.Faces
	err   error
}

func (p photos) Original(context.Context, string) (image.Image, error) {
	if p.err != nil {
		return nil, p.err
	}
	return image.NewRGBA(image.Rect(0, 0, 40, 30)), nil
}

func (p photos) SavedFaces(context.Context, string) (plugin.Faces, error) {
	return p.saved, p.err
}

// serve sends method path with body to the plugin's routes over p, finding
// found on every photo.
func serve(t *testing.T, p photos, found plugin.Faces, method, path, body string) (int, string) {
	t.Helper()
	s := &server{photos: p, detect: func(img image.Image) (plugin.Faces, error) {
		if img.Bounds().Dx() != 40 {
			t.Errorf("detect got a %v photo", img.Bounds())
		}
		return found, nil
	}}
	rec := plugintest.Serve(t, plugintest.Routes(ID, s.addRoutes), method, path, body)
	return rec.Code, rec.Body.String()
}

func TestSaved(t *testing.T) {
	gone := &plugin.Failure{Status: http.StatusNotFound, Message: "Only photos", Body: map[string]string{"message": "Only photos"}}
	tests := []struct {
		name   string
		query  string
		p      photos
		status int
		want   string
	}{
		{"saved", "?key=photos/k.jpg", photos{saved: plugin.Faces{{X: 1, Y: 2, Width: 30, Height: 40, Blocks: 8}}}, http.StatusOK, `"faces":[{"x":1,"y":2,"width":30,"height":40,"blocks":8}]`},
		{"none", "?key=photos/k.jpg", photos{}, http.StatusOK, `"faces":[]`},
		{"no key", "", photos{}, http.StatusBadRequest, "its key is missing"},
		{"not a pipeline photo", "?key=k.jpg", photos{err: gone}, http.StatusNotFound, "Only photos"},
		{"other failure", "?key=photos/k.jpg", photos{err: errors.New("disk on fire")}, http.StatusInternalServerError, "Couldn't read"},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			status, body := serve(t, tt.p, nil, http.MethodGet, "/"+ID+"/saved"+tt.query, "")
			if status != tt.status || !strings.Contains(body, tt.want) {
				t.Errorf("status = %d, body %s; want %d with %q", status, body, tt.status, tt.want)
			}
		})
	}
}

func TestDetect(t *testing.T) {
	found := plugin.Faces{{X: 5, Y: 5, Width: 10, Height: 10, Blocks: 8}}
	gone := &plugin.Failure{Status: http.StatusNotFound, Message: "That photo isn't in the bucket.", Body: map[string]string{"message": "That photo isn't in the bucket."}}
	tests := []struct {
		name   string
		body   string
		p      photos
		status int
		want   string
	}{
		{"found", `{"key":"photos/k.jpg"}`, photos{}, http.StatusOK, `"faces":[{"x":5,"y":5,"width":10,"height":10,"blocks":8}]`},
		{"no key", `{}`, photos{}, http.StatusBadRequest, "its key is missing"},
		{"gone", `{"key":"photos/k.jpg"}`, photos{err: gone}, http.StatusNotFound, "isn't in the bucket"},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			status, body := serve(t, tt.p, found, http.MethodPost, "/"+ID+"/detect", tt.body)
			if status != tt.status || !strings.Contains(body, tt.want) {
				t.Errorf("status = %d, body %s; want %d with %q", status, body, tt.status, tt.want)
			}
		})
	}
}
