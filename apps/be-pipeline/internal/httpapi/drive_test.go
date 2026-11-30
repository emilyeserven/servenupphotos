package httpapi

import (
	"context"
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/gdrive"
)

func TestDriveFiles(t *testing.T) {
	files := func(_ context.Context, link string) (gdrive.Listing, error) {
		if link == "https://drive.google.com/drive/folders/private" {
			return gdrive.Listing{}, &gdrive.Error{Message: "Google Drive didn't share it.", Status: http.StatusForbidden}
		}
		return gdrive.Listing{Files: []gdrive.File{{ID: "1a", Name: "DSCF4800.jpg"}}, Skipped: []string{}}, nil
	}
	tests := []struct {
		name, query string
		status      int
	}{
		{"listed", "?link=https://drive.google.com/drive/folders/shared", http.StatusOK},
		{"not shared", "?link=https://drive.google.com/drive/folders/private", http.StatusForbidden},
		{"no link", "", http.StatusBadRequest},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			req := httptest.NewRequestWithContext(t.Context(), http.MethodGet, "/photos/drive"+tt.query, nil)
			rec := httptest.NewRecorder()
			handleDriveFiles(files)(rec, req)
			if rec.Code != tt.status {
				t.Fatalf("status = %d, body %s; want %d", rec.Code, rec.Body, tt.status)
			}
			if tt.status != http.StatusOK {
				return
			}
			var got gdrive.Listing
			if err := json.Unmarshal(rec.Body.Bytes(), &got); err != nil || len(got.Files) != 1 || got.Files[0].Name != "DSCF4800.jpg" {
				t.Errorf("body = %s; want the listing", rec.Body)
			}
		})
	}
}

func TestDriveFile(t *testing.T) {
	open := func(_ context.Context, id string) (gdrive.Download, error) {
		name := map[string]string{"photo": "DSCF4800.jpg", "notes": "notes.txt"}[id]
		if name == "" {
			return gdrive.Download{}, &gdrive.Error{Message: "Google Drive has nothing at that link.", Status: http.StatusNotFound}
		}
		return gdrive.Download{Name: name, Body: io.NopCloser(strings.NewReader("\xff\xd8\xff"))}, nil
	}
	mux := http.NewServeMux()
	mux.HandleFunc("GET /photos/drive/{id}", handleDriveFile(open))
	tests := []struct {
		id     string
		status int
	}{
		{"photo", http.StatusOK},
		{"notes", http.StatusUnsupportedMediaType},
		{"gone", http.StatusNotFound},
	}
	for _, tt := range tests {
		t.Run(tt.id, func(t *testing.T) {
			req := httptest.NewRequestWithContext(t.Context(), http.MethodGet, "/photos/drive/"+tt.id, nil)
			rec := httptest.NewRecorder()
			mux.ServeHTTP(rec, req)
			if rec.Code != tt.status {
				t.Fatalf("status = %d, body %s; want %d", rec.Code, rec.Body, tt.status)
			}
			if tt.status != http.StatusOK {
				return
			}
			if got := rec.Header().Get("Content-Disposition"); got != "attachment; filename=DSCF4800.jpg" {
				t.Errorf("Content-Disposition = %q", got)
			}
			if rec.Header().Get("Content-Type") != "image/jpeg" || rec.Body.String() != "\xff\xd8\xff" {
				t.Errorf("answer = %q %q; want the JPEG", rec.Header().Get("Content-Type"), rec.Body)
			}
		})
	}
}
