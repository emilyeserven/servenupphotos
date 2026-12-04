package httpapi

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/instagram"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
)

const queueBody = `{"photoPath":"data/photos/lantern.json","photoName":"Lantern","originalKey":"photos/0123456789ab-lantern.jpg",
"day":"2026-12-05","at":"2026-12-05T14:00:00Z","caption":"Late light.","altText":" A lantern. ","crop":{"ratio":"fit","position":0.5}}`

func TestQueueInstagramPostCutsThePhoto(t *testing.T) {
	dir := t.TempDir()
	store := settings.NewStore(filepath.Join(dir, "settings.json"))
	queue := instagram.NewQueue(filepath.Join(dir, "instagram-queue.json"))
	var cutKey string
	cut := func(_ context.Context, _ settings.R2, key, _ string, _ instagram.Crop) (instagram.Image, error) {
		cutKey = key
		return instagram.Image{URL: "https://cdn.example/instagram/x-lantern.jpg", Width: 1440, Height: 1800}, nil
	}
	mux := http.NewServeMux()
	mux.HandleFunc("PUT /instagram/queue/{id}", handleQueueInstagramPost(store, queue, cut))
	mux.HandleFunc("GET /instagram/queue", handleInstagramQueue(queue))
	mux.HandleFunc("DELETE /instagram/queue/{id}", handleDeleteInstagramPost(queue))

	rec := httptest.NewRecorder()
	mux.ServeHTTP(rec, httptest.NewRequestWithContext(t.Context(), http.MethodPut, "/instagram/queue/p1", strings.NewReader(queueBody)))
	if rec.Code != http.StatusOK {
		t.Fatalf("PUT status = %d (%s)", rec.Code, rec.Body)
	}
	if cutKey != "photos/0123456789ab-lantern.jpg" {
		t.Errorf("cut %q, want the original", cutKey)
	}
	rec = httptest.NewRecorder()
	mux.ServeHTTP(rec, httptest.NewRequestWithContext(t.Context(), http.MethodGet, "/instagram/queue", nil))
	var list instagramQueueList
	if err := json.Unmarshal(rec.Body.Bytes(), &list); err != nil || len(list.Posts) != 1 {
		t.Fatalf("GET = %s (%v), want one post", rec.Body, err)
	}
	got := list.Posts[0]
	if got.ID != "p1" || got.Status != instagram.StatusQueued || got.AltText != "A lantern." || got.Image.Width != 1440 || !got.At.Equal(time.Date(2026, 12, 5, 14, 0, 0, 0, time.UTC)) {
		t.Errorf("queued = %+v", got)
	}
	rec = httptest.NewRecorder()
	mux.ServeHTTP(rec, httptest.NewRequestWithContext(t.Context(), http.MethodDelete, "/instagram/queue/p1", nil))
	if rec.Code != http.StatusOK {
		t.Errorf("DELETE status = %d", rec.Code)
	}
	rec = httptest.NewRecorder()
	mux.ServeHTTP(rec, httptest.NewRequestWithContext(t.Context(), http.MethodDelete, "/instagram/queue/p1", nil))
	if rec.Code != http.StatusNotFound {
		t.Errorf("DELETE again status = %d, want 404", rec.Code)
	}
}

func TestQueueInstagramPostRefusesABadPost(t *testing.T) {
	dir := t.TempDir()
	store := settings.NewStore(filepath.Join(dir, "settings.json"))
	queue := instagram.NewQueue(filepath.Join(dir, "instagram-queue.json"))
	h := handleQueueInstagramPost(store, queue, nil)
	for name, body := range map[string]string{
		"no caption": strings.Replace(queueBody, `"Late light."`, `" "`, 1),
		"3:4 crop":   strings.Replace(queueBody, `"fit"`, `"3:4"`, 1),
		"no time":    strings.Replace(queueBody, `"at":"2026-12-05T14:00:00Z",`, "", 1),
	} {
		rec := httptest.NewRecorder()
		h(rec, httptest.NewRequestWithContext(t.Context(), http.MethodPut, "/instagram/queue/p1", strings.NewReader(body)))
		if rec.Code != http.StatusBadRequest {
			t.Errorf("%s: status = %d, want 400", name, rec.Code)
		}
	}
}
