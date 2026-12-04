package instagram

import (
	"errors"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
)

// fakeInstagram answers the Instagram API's calls, keeping each one's path
// and form.
type fakeInstagram struct {
	mu    sync.Mutex
	calls []string
	forms map[string]map[string]string
	// fail answers this path with a 400.
	fail string
}

func (f *fakeInstagram) start(t *testing.T) *Client {
	t.Helper()
	f.forms = map[string]map[string]string{}
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		_ = r.ParseForm()
		f.mu.Lock()
		f.calls = append(f.calls, r.Method+" "+r.URL.Path)
		form := map[string]string{}
		for k := range r.Form {
			form[k] = r.Form.Get(k)
		}
		f.forms[r.URL.Path] = form
		f.mu.Unlock()
		if r.URL.Path == f.fail {
			w.WriteHeader(http.StatusBadRequest)
			_, _ = w.Write([]byte(`{"error":{"message":"The aspect ratio is not supported."}}`))
			return
		}
		switch r.URL.Path {
		case "/me":
			_, _ = w.Write([]byte(`{"user_id":"17","username":"servenup"}`))
		case "/17/media":
			_, _ = w.Write([]byte(`{"id":"c1"}`))
		case "/c1":
			_, _ = w.Write([]byte(`{"status_code":"FINISHED"}`))
		case "/17/media_publish":
			_, _ = w.Write([]byte(`{"id":"m1"}`))
		case "/m1":
			_, _ = w.Write([]byte(`{"permalink":"https://www.instagram.com/p/abc/"}`))
		case "/refresh_access_token":
			_, _ = w.Write([]byte(`{"access_token":"fresh-token","expires_in":5184000}`))
		}
	}))
	t.Cleanup(srv.Close)
	return &Client{BaseURL: srv.URL, HTTP: srv.Client()}
}

var now = time.Date(2026, 12, 3, 15, 0, 0, 0, time.UTC)

func newScheduler(t *testing.T, f *fakeInstagram, token string) (*Scheduler, *settings.Store) {
	t.Helper()
	dir := t.TempDir()
	store := settings.NewStore(filepath.Join(dir, "settings.json"))
	if _, err := store.UpdateInstagram(settings.InstagramUpdate{Token: &token}); err != nil {
		t.Fatal(err)
	}
	return &Scheduler{
		Queue:  NewQueue(filepath.Join(dir, "instagram-queue.json")),
		Tokens: store,
		API:    f.start(t),
		Now:    func() time.Time { return now },
	}, store
}

func queued(id string, at time.Time) Item {
	return Item{ID: id, PhotoPath: "data/photos/" + id + ".json", At: at, Caption: "Late light.", AltText: "A river.", Image: Image{URL: "https://cdn.example/instagram/" + id + ".jpg"}}
}

func TestPostDuePostsOnlyWhatIsDue(t *testing.T) {
	f := &fakeInstagram{}
	s, _ := newScheduler(t, f, "token-1234567890")
	for _, it := range []Item{queued("due", now.Add(-time.Minute)), queued("later", now.Add(time.Hour))} {
		if _, err := s.Queue.Put(it); err != nil {
			t.Fatal(err)
		}
	}
	s.PostDue(t.Context())

	due, _ := s.Queue.Get("due")
	if due.Status != StatusPosted || due.Published == nil || due.Published.Permalink != "https://www.instagram.com/p/abc/" {
		t.Errorf("due = %+v, want posted with its link", due)
	}
	later, _ := s.Queue.Get("later")
	if later.Status != StatusQueued {
		t.Errorf("later status = %q, want still queued", later.Status)
	}
	form := f.forms["/17/media"]
	if form["image_url"] != "https://cdn.example/instagram/due.jpg" || form["caption"] != "Late light." || form["alt_text"] != "A river." || form["access_token"] != "token-1234567890" {
		t.Errorf("container form = %v", form)
	}
	if f.forms["/17/media_publish"]["creation_id"] != "c1" {
		t.Errorf("publish form = %v, want creation_id c1", f.forms["/17/media_publish"])
	}
}

func TestPostRecordsInstagramsError(t *testing.T) {
	f := &fakeInstagram{fail: "/17/media"}
	s, _ := newScheduler(t, f, "token-1234567890")
	if _, err := s.Queue.Put(queued("a", now.Add(time.Hour))); err != nil {
		t.Fatal(err)
	}
	got, err := s.Post(t.Context(), "a")
	if err != nil {
		t.Fatalf("Post() error = %v", err)
	}
	if got.Status != StatusFailed || !strings.Contains(got.Error, "aspect ratio") {
		t.Errorf("Post() = %+v, want failed with Instagram's message", got)
	}
	// A failed post can be tried again; a posted one can't.
	f.fail = ""
	if got, _ = s.Post(t.Context(), "a"); got.Status != StatusPosted {
		t.Errorf("retry = %+v, want posted", got)
	}
	if _, err := s.Post(t.Context(), "a"); !errors.Is(err, ErrBusy) {
		t.Errorf("posting again error = %v, want ErrBusy", err)
	}
	if _, err := s.Queue.Put(queued("a", now)); !errors.Is(err, ErrBusy) {
		t.Errorf("replacing a posted post error = %v, want ErrBusy", err)
	}
}

func TestPostWithoutAToken(t *testing.T) {
	s, _ := newScheduler(t, &fakeInstagram{}, "")
	if _, err := s.Queue.Put(queued("a", now)); err != nil {
		t.Fatal(err)
	}
	got, _ := s.Post(t.Context(), "a")
	if got.Status != StatusFailed || !strings.Contains(got.Error, "Settings") {
		t.Errorf("Post() = %+v, want failed asking for a token", got)
	}
}

func TestRecoverFailsPostsLeftPosting(t *testing.T) {
	s, _ := newScheduler(t, &fakeInstagram{}, "token-1234567890")
	if _, err := s.Queue.Put(queued("a", now.Add(-time.Minute))); err != nil {
		t.Fatal(err)
	}
	if _, err := s.Queue.claimDue(now); err != nil {
		t.Fatal(err)
	}
	if err := s.Queue.recover(); err != nil {
		t.Fatal(err)
	}
	got, _ := s.Queue.Get("a")
	if got.Status != StatusFailed || got.Error != interruptedMessage {
		t.Errorf("after recover = %+v, want failed", got)
	}
}

func TestRefreshTokenOnceItsAWeekOld(t *testing.T) {
	f := &fakeInstagram{}
	s, store := newScheduler(t, f, "old-token-1234567890")
	// Just saved: too new to refresh.
	s.refreshToken(t.Context())
	if cfg, _ := store.Instagram(); cfg.Token != "old-token-1234567890" {
		t.Fatalf("token = %q, want it kept while new", cfg.Token)
	}
	s.Now = func() time.Time { return time.Now().Add(8 * 24 * time.Hour) }
	s.refreshToken(t.Context())
	if cfg, _ := store.Instagram(); cfg.Token != "fresh-token" {
		t.Errorf("token = %q, want the refreshed one", cfg.Token)
	}
}

func TestDeleteLeavesAPostingPost(t *testing.T) {
	s, _ := newScheduler(t, &fakeInstagram{}, "")
	if _, err := s.Queue.Put(queued("a", now)); err != nil {
		t.Fatal(err)
	}
	if _, err := s.Queue.claim("a"); err != nil {
		t.Fatal(err)
	}
	if err := s.Queue.Delete("a"); !errors.Is(err, ErrBusy) {
		t.Errorf("Delete(posting) error = %v, want ErrBusy", err)
	}
	if err := s.Queue.Delete("missing"); !errors.Is(err, ErrNotFound) {
		t.Errorf("Delete(missing) error = %v, want ErrNotFound", err)
	}
}
