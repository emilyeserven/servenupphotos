package hermes

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin/plugintest"
)

// fakeHermes is a Hermes API server for tests: it knows the sessions in known, and records the
// turns it's sent.
type fakeHermes struct {
	mu      sync.Mutex
	known   map[string]bool
	created []string
	turns   []map[string]any
	key     string
	// profileKeys are the named profiles Hermes serves at /p/<name>/, with each one's own key.
	profileKeys map[string]string
	// profiles is the profile each turn went to, "" for the default one.
	profiles []string
}

func (f *fakeHermes) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	f.mu.Lock()
	defer f.mu.Unlock()
	name, key := f.profileOf(r)
	if r.Header.Get("Authorization") != "Bearer "+key {
		w.WriteHeader(http.StatusUnauthorized)
		return
	}
	switch {
	case r.URL.Path == "/v1/skills":
		_, _ = w.Write([]byte(`{"object":"list","data":[{"name":"servenup-pipeline","description":"…","category":"photos"}]}`))
	case r.URL.Path == "/api/model/options":
		_, _ = w.Write([]byte(`{"model":"claude-sonnet-5-5","provider":"anthropic","providers":[
			{"slug":"anthropic","name":"Anthropic","models":["claude-sonnet-5-5",{"id":"claude-opus-5-5"}]},
			{"slug":"openrouter","name":"OpenRouter","authenticated":false,"models":["x"]}]}`))
	case r.URL.Path == "/api/sessions" && r.Method == http.MethodPost:
		var body struct{ Title string }
		_ = json.NewDecoder(r.Body).Decode(&body)
		id := "api_" + string(rune('a'+len(f.created)))
		f.created = append(f.created, body.Title)
		f.known[id] = true
		w.WriteHeader(http.StatusCreated)
		_ = json.NewEncoder(w).Encode(map[string]any{"session": map[string]string{"id": id, "title": body.Title}})
	case strings.HasPrefix(r.URL.Path, "/api/sessions/") && strings.HasSuffix(r.URL.Path, "/chat"):
		id := strings.TrimSuffix(strings.TrimPrefix(r.URL.Path, "/api/sessions/"), "/chat")
		if !f.known[id] {
			w.WriteHeader(http.StatusNotFound)
			_, _ = w.Write([]byte(`{"error":{"message":"Session not found"}}`))
			return
		}
		var body map[string]any
		_ = json.NewDecoder(r.Body).Decode(&body)
		f.turns = append(f.turns, body)
		f.profiles = append(f.profiles, name)
		_, _ = w.Write([]byte(`{"status":"completed","session_id":"` + id + `","message":{"role":"assistant","content":"{\"photos\":[]}"},"runtime":{"provider":"anthropic","model":"claude-opus-5-5"}}`))
	default:
		w.WriteHeader(http.StatusNotFound)
	}
}

// profileOf takes a /p/<name> prefix off the request's path, as Hermes does with
// gateway.multiplex_profiles on, and answers the profile and the key it takes.
func (f *fakeHermes) profileOf(r *http.Request) (string, string) {
	rest, ok := strings.CutPrefix(r.URL.Path, "/p/")
	if !ok {
		return "", f.key
	}
	name, tail, _ := strings.Cut(rest, "/")
	r.URL.Path = "/" + tail
	key, known := f.profileKeys[name]
	if !known {
		key = "\x00unknown profile"
	}
	return name, key
}

// newTest starts a fake Hermes and a server whose settings point at it.
func newTest(t *testing.T) (*fakeHermes, *server, *http.ServeMux) {
	t.Helper()
	fake := &fakeHermes{known: map[string]bool{}, key: "secret-key-1234", profileKeys: map[string]string{"photo-editor": "editor-key-5678"}}
	hs := httptest.NewServer(fake)
	t.Cleanup(hs.Close)
	store := &plugintest.Settings{}
	s := &server{settings: store, http: hs.Client(), now: func() time.Time { return time.Date(2026, 12, 5, 21, 30, 12, 0, time.UTC) }}
	cur := saved{URL: hs.URL, Key: fake.key}
	b, _ := json.Marshal(cur)
	store.Raw = b
	mux := http.NewServeMux()
	s.addRoutes(plugin.NewRouter(mux, ID, func() bool { return true }))
	return fake, s, mux
}

// do sends one request to mux and answers its status and decoded body.
func do(t *testing.T, mux *http.ServeMux, method, path, body string) (int, map[string]any) {
	t.Helper()
	req := httptest.NewRequest(method, path, strings.NewReader(body))
	rec := httptest.NewRecorder()
	mux.ServeHTTP(rec, req)
	var out map[string]any
	_ = json.Unmarshal(rec.Body.Bytes(), &out)
	return rec.Code, out
}

func TestSettingsNeverAnswerTheKey(t *testing.T) {
	_, _, mux := newTest(t)
	code, out := do(t, mux, "GET", "/hermes/settings", "")
	if code != 200 {
		t.Fatalf("status %d", code)
	}
	key := out["key"].(map[string]any)
	if key["set"] != true || key["last4"] != "1234" {
		t.Fatalf("key %v", key)
	}
	if strings.Contains(mustJSON(out), "secret-key") {
		t.Fatal("the key left the backend")
	}
}

func TestSaveKeepsTheKeyWhenLeftOut(t *testing.T) {
	_, s, mux := newTest(t)
	code, _ := do(t, mux, "PUT", "/hermes/settings", `{"url":"http://host.docker.internal:8642/"}`)
	if code != 200 {
		t.Fatalf("status %d", code)
	}
	var cur saved
	_ = s.settings.Read(&cur)
	if cur.URL != "http://host.docker.internal:8642" || cur.Key != "secret-key-1234" {
		t.Fatalf("saved %+v", cur)
	}
	if code, _ := do(t, mux, "PUT", "/hermes/settings", `{"url":"localhost"}`); code != 400 {
		t.Fatalf("a URL without a scheme saved: %d", code)
	}
}

func TestTestConnectionFindsTheSkill(t *testing.T) {
	_, _, mux := newTest(t)
	_, out := do(t, mux, "POST", "/hermes/settings/test", `{}`)
	if out["ok"] != true || !strings.Contains(out["message"].(string), "with the servenup-pipeline skill") {
		t.Fatalf("answer %v", out)
	}
	_, out = do(t, mux, "POST", "/hermes/settings/test", `{"key":"wrong"}`)
	if out["ok"] != false || !strings.Contains(out["message"].(string), "refused the API key") {
		t.Fatalf("answer %v", out)
	}
}

func TestModelsListsSignedInProviders(t *testing.T) {
	_, _, mux := newTest(t)
	code, out := do(t, mux, "GET", "/hermes/models", "")
	if code != 200 {
		t.Fatalf("status %d %v", code, out)
	}
	models := out["models"].([]any)
	if len(models) != 2 {
		t.Fatalf("models %v", models)
	}
	second := models[1].(map[string]any)
	if second["model"] != "claude-opus-5-5" || second["providerName"] != "Anthropic" {
		t.Fatalf("second model %v", second)
	}
	def := out["default"].(map[string]any)
	if def["model"] != "claude-sonnet-5-5" || def["providerName"] != "Anthropic" {
		t.Fatalf("default %v", def)
	}
}

func TestSendKeepsOneSessionPerPage(t *testing.T) {
	fake, _, mux := newTest(t)
	body := `{"feature":"Bulk tagging","prompt":"Tag these","provider":"anthropic","model":"claude-opus-5-5"}`
	code, out := do(t, mux, "POST", "/hermes/send", body)
	if code != 200 {
		t.Fatalf("status %d %v", code, out)
	}
	if out["answer"] != `{"photos":[]}` || out["model"] != "claude-opus-5-5" {
		t.Fatalf("answer %v", out)
	}
	if out["sessionTitle"] != "ServenUp · Bulk tagging · Dec 5 21:30:12" {
		t.Fatalf("title %v", out["sessionTitle"])
	}
	do(t, mux, "POST", "/hermes/send", body)
	if len(fake.created) != 1 || len(fake.turns) != 2 {
		t.Fatalf("created %v, turns %d", fake.created, len(fake.turns))
	}
	turn := fake.turns[0]
	if turn["message"] != "Tag these" || turn["provider"] != "anthropic" || turn["system_message"] == nil {
		t.Fatalf("turn %v", turn)
	}
	do(t, mux, "POST", "/hermes/send", `{"feature":"Bulk tagging","prompt":"Again","newSession":true}`)
	if len(fake.created) != 2 {
		t.Fatalf("New session didn't start one: %v", fake.created)
	}
	if _, ok := fake.turns[2]["model"]; ok {
		t.Fatalf("Hermes default sent a model: %v", fake.turns[2])
	}
}

func TestSendStartsAgainWhenTheSessionIsGone(t *testing.T) {
	fake, _, mux := newTest(t)
	do(t, mux, "POST", "/hermes/send", `{"feature":"Alt text","prompt":"Describe"}`)
	fake.known = map[string]bool{}
	code, out := do(t, mux, "POST", "/hermes/send", `{"feature":"Alt text","prompt":"Describe"}`)
	if code != 200 || len(fake.created) != 2 {
		t.Fatalf("status %d %v, created %v", code, out, fake.created)
	}
}

func TestSendChecksTheBody(t *testing.T) {
	_, _, mux := newTest(t)
	for _, body := range []string{
		`{"feature":"","prompt":"x"}`,
		`{"feature":"Bulk tagging","prompt":"  "}`,
		`{"feature":"Bulk tagging","prompt":"x","model":"only-a-model"}`,
	} {
		if code, _ := do(t, mux, "POST", "/hermes/send", body); code != 400 {
			t.Errorf("%s: status %d", body, code)
		}
	}
}

func TestErrorMessageReadsEachShape(t *testing.T) {
	for raw, want := range map[string]string{
		`{"error":{"message":"a"}}`: "a",
		`{"error":"b"}`:             "b",
		`{"message":"c"}`:           "c",
		`not json`:                  "",
	} {
		if got := errorMessage([]byte(raw)); got != want {
			t.Errorf("%s: %q", raw, got)
		}
	}
}

func mustJSON(v any) string {
	b, _ := json.Marshal(v)
	return string(b)
}

func TestSkillsReadsBothShapes(t *testing.T) {
	for _, body := range []string{
		`{"object":"list","data":[{"name":"servenup-pipeline"}]}`,
		`[{"name":"servenup-pipeline"}]`,
	} {
		hs := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
			_, _ = w.Write([]byte(body))
		}))
		skills, err := conn{http: hs.Client(), base: hs.URL, key: "k"}.skills(t.Context())
		hs.Close()
		if err != nil || len(skills) != 1 || skills[0].Name != pipelineSkill {
			t.Errorf("%s: %v %v", body, skills, err)
		}
	}
}

func TestSaveProfilesKeepsEachKeyWhenLeftOut(t *testing.T) {
	_, s, mux := newTest(t)
	code, out := do(t, mux, "PUT", "/hermes/profiles", `{"profiles":[{"name":"photo-editor","key":"editor-key-5678"},{"name":"tagger","key":""}]}`)
	if code != 200 {
		t.Fatalf("status %d %v", code, out)
	}
	code, out = do(t, mux, "PUT", "/hermes/profiles", `{"profiles":[{"name":"tagger"},{"name":"photo-editor"}]}`)
	if code != 200 {
		t.Fatalf("status %d %v", code, out)
	}
	var cur saved
	_ = s.settings.Read(&cur)
	if len(cur.Profiles) != 2 || cur.Profiles[0].Name != "tagger" || cur.Profiles[1].Key != "editor-key-5678" {
		t.Fatalf("saved %+v", cur.Profiles)
	}
	if strings.Contains(mustJSON(out), "editor-key") {
		t.Fatal("a profile's key left the backend")
	}
	listed := out["profiles"].([]any)[1].(map[string]any)["key"].(map[string]any)
	if listed["set"] != true || listed["last4"] != "5678" {
		t.Fatalf("listed key %v", listed)
	}
}

func TestSaveProfilesChecksTheNames(t *testing.T) {
	_, _, mux := newTest(t)
	for _, body := range []string{
		`{"profiles":[{"name":"has space"}]}`,
		`{"profiles":[{"name":"../etc"}]}`,
		`{"profiles":[{"name":"a"},{"name":"a"}]}`,
		`{"profiles":[{"name":"default"}]}`,
	} {
		if code, _ := do(t, mux, "PUT", "/hermes/profiles", body); code != 400 {
			t.Errorf("%s: status %d", body, code)
		}
	}
}

func TestSendToAProfileUsesItsPathKeyAndSessions(t *testing.T) {
	fake, _, mux := newTest(t)
	do(t, mux, "PUT", "/hermes/profiles", `{"profiles":[{"name":"photo-editor","key":"editor-key-5678"},{"name":"tagger"}]}`)
	do(t, mux, "POST", "/hermes/send", `{"feature":"Alt text","prompt":"Describe"}`)
	code, out := do(t, mux, "POST", "/hermes/send", `{"feature":"Alt text","prompt":"Describe","profile":"photo-editor"}`)
	if code != 200 {
		t.Fatalf("status %d %v", code, out)
	}
	if len(fake.created) != 2 || fake.profiles[1] != "photo-editor" {
		t.Fatalf("created %v, profiles %v", fake.created, fake.profiles)
	}
	if code, out := do(t, mux, "GET", "/hermes/models?profile=photo-editor", ""); code != 200 {
		t.Fatalf("models status %d %v", code, out)
	}
	if code, out := do(t, mux, "POST", "/hermes/send", `{"feature":"Alt text","prompt":"x","profile":"tagger"}`); code != 400 || !strings.Contains(mustJSON(out), "profiles/tagger/.env") {
		t.Fatalf("a profile without a key: %d %v", code, out)
	}
	if code, _ := do(t, mux, "GET", "/hermes/models?profile=nobody", ""); code != 400 {
		t.Fatalf("an unknown profile: %d", code)
	}
}

func TestSkillAnswersTheSkillFile(t *testing.T) {
	_, _, mux := newTest(t)
	code, out := do(t, mux, "GET", "/hermes/skill", "")
	if code != 200 || out["name"] != pipelineSkill || !strings.HasPrefix(out["content"].(string), "---\nname: servenup-pipeline\n") {
		t.Fatalf("status %d %v", code, out)
	}
}
