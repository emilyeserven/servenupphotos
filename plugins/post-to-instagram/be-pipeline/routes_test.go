package posttoinstagram

import (
	"context"
	"encoding/json"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin/plugintest"
)

const queueBody = `{"photoPath":"data/photos/lantern.json","photoName":"Lantern","originalKey":"photos/0123456789ab-lantern.jpg",
"day":"2026-12-05","at":"2026-12-05T14:00:00Z","caption":"Late light.","altText":" A lantern. ","crop":{"ratio":"fit","position":0.5}}`

// fakePhotos is a plugin.Photos that remembers the key it cut; its other
// methods are never called.
type fakePhotos struct {
	plugin.Photos
	key string
}

func (f *fakePhotos) CutOriginal(_ context.Context, key, _, _ string, _ int, cut func(int, int) plugin.Cut) (plugin.Image, error) {
	f.key = key
	c := cut(3000, 4000)
	return plugin.Image{URL: "https://cdn.example/instagram/x-lantern.jpg", Width: c.OutWidth, Height: c.OutHeight}, nil
}

// testRoutes is the plugin's routes, switched on, over a queue in a
// temporary folder and settings in memory.
func testRoutes(t *testing.T, photos plugin.Photos) http.Handler {
	t.Helper()
	queue := NewQueue(filepath.Join(t.TempDir(), "queue.json"))
	tokens := Tokens{Settings: &plugintest.Settings{}}
	s := &server{
		queue:     queue,
		scheduler: &Scheduler{Queue: queue, Tokens: tokens, API: NewClient(), Log: slog.New(slog.DiscardHandler), Now: time.Now},
		tokens:    tokens,
		photos:    photos,
		log:       slog.New(slog.DiscardHandler),
		now:       func() time.Time { return now },
	}
	mux := http.NewServeMux()
	s.addRoutes(plugin.NewRouter(mux, ID, func() bool { return true }))
	return mux
}

func call(t *testing.T, h http.Handler, method, path, body string) *httptest.ResponseRecorder {
	t.Helper()
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequestWithContext(t.Context(), method, path, strings.NewReader(body)))
	return rec
}

func TestQueuePostCutsThePhoto(t *testing.T) {
	photos := &fakePhotos{}
	h := testRoutes(t, photos)

	if rec := call(t, h, http.MethodPut, "/post-to-instagram/queue/p1", queueBody); rec.Code != http.StatusOK {
		t.Fatalf("PUT status = %d (%s)", rec.Code, rec.Body)
	}
	if photos.key != "photos/0123456789ab-lantern.jpg" {
		t.Errorf("cut %q, want the original", photos.key)
	}
	rec := call(t, h, http.MethodGet, "/post-to-instagram/queue", "")
	var list queueList
	if err := json.Unmarshal(rec.Body.Bytes(), &list); err != nil || len(list.Posts) != 1 {
		t.Fatalf("GET = %s (%v), want one post", rec.Body, err)
	}
	got := list.Posts[0]
	if got.ID != "p1" || got.Status != StatusQueued || got.AltText != "A lantern." || got.Image.Width != 1440 || !got.At.Equal(time.Date(2026, 12, 5, 14, 0, 0, 0, time.UTC)) {
		t.Errorf("queued = %+v", got)
	}
	if rec := call(t, h, http.MethodDelete, "/post-to-instagram/queue/p1", ""); rec.Code != http.StatusOK {
		t.Errorf("DELETE status = %d", rec.Code)
	}
	if rec := call(t, h, http.MethodDelete, "/post-to-instagram/queue/p1", ""); rec.Code != http.StatusNotFound {
		t.Errorf("DELETE again status = %d, want 404", rec.Code)
	}
}

func TestQueuePostRefusesABadPost(t *testing.T) {
	h := testRoutes(t, nil)
	for name, body := range map[string]string{
		"no caption": strings.Replace(queueBody, `"Late light."`, `" "`, 1),
		"3:4 crop":   strings.Replace(queueBody, `"fit"`, `"3:4"`, 1),
		"no time":    strings.Replace(queueBody, `"at":"2026-12-05T14:00:00Z",`, "", 1),
	} {
		if rec := call(t, h, http.MethodPut, "/post-to-instagram/queue/p1", body); rec.Code != http.StatusBadRequest {
			t.Errorf("%s: status = %d, want 400", name, rec.Code)
		}
	}
}

func TestSettingsKeepReplaceAndClearTheToken(t *testing.T) {
	h := testRoutes(t, nil)
	status := func(rec *httptest.ResponseRecorder) plugin.SecretStatus {
		t.Helper()
		var got publicSettings
		if err := json.Unmarshal(rec.Body.Bytes(), &got); err != nil {
			t.Fatalf("%s: %v", rec.Body, err)
		}
		return got.Token
	}
	if got := status(call(t, h, http.MethodGet, "/post-to-instagram/settings", "")); got.Set {
		t.Fatalf("new settings = %+v, want no token", got)
	}
	if got := status(call(t, h, http.MethodPut, "/post-to-instagram/settings", `{"token":"token-abcdefgh1234"}`)); !got.Set || got.Last4 != "1234" {
		t.Fatalf("after replace = %+v, want set, ending 1234", got)
	}
	if got := status(call(t, h, http.MethodPut, "/post-to-instagram/settings", `{}`)); !got.Set {
		t.Fatalf("after keep = %+v, want still set", got)
	}
	if got := status(call(t, h, http.MethodPut, "/post-to-instagram/settings", `{"token":""}`)); got.Set {
		t.Fatalf("after clear = %+v, want none", got)
	}
}

func TestQueueMovesIntoThePluginFolder(t *testing.T) {
	settingsDir := t.TempDir()
	legacy := filepath.Join(settingsDir, "instagram-queue.json")
	if err := writeFile(legacy, "[]"); err != nil {
		t.Fatal(err)
	}
	dir := filepath.Join(settingsDir, "plugins", ID)
	got := queuePath(dir, plugin.Services{Logger: slog.New(slog.DiscardHandler)})
	if got != filepath.Join(dir, "queue.json") || !exists(got) || exists(legacy) {
		t.Errorf("queuePath = %q (exists %v, legacy exists %v), want the queue moved into %s", got, exists(got), exists(legacy), dir)
	}
}
