// Package plugin is the contract between the be-pipeline and the Go part of
// each plugin (plugins/<id>/be-pipeline). Every plugin is compiled in: its
// package calls Register from an init function, and cmd/api's generated
// plugins_gen.go imports each one so that init runs. Whether a plugin is on
// is a switch in the pipeline's Plugins settings, checked on every request,
// so turning one on or off never needs a rebuild or a restart.
//
// > Frontend analogy: Register is like pushing a route object onto an array
// that the app's router reads at start-up, and the on/off check is a route
// guard (TanStack Router's beforeLoad) that runs on every visit.
package plugin

import (
	"context"
	"encoding/json"
	"fmt"
	"log/slog"
	"net/http"
	"regexp"
	"slices"
	"strings"
	"sync"
	"time"
)

// Plugin is one plugin's Go part, as its package registers it.
type Plugin struct {
	// ID is the plugin's folder name under plugins/, in kebab-case, such as
	// "instagram". Its routes all start with /<ID>.
	ID string
	// Name is what the Plugins settings page calls the plugin, such as
	// "Instagram".
	Name string
	// Description is one sentence on the Plugins settings page saying what
	// the plugin adds.
	Description string
	// Icon is the Lucide icon (https://lucide.dev/icons) on the plugin's
	// tile on the Plugins settings page, by its kebab-case name, such as
	// "book-open". Empty shows a puzzle piece.
	Icon string
	// OnByDefault turns the plugin on until its switch is first flipped.
	OnByDefault bool
	// Requires are the IDs of the plugins this one builds on, such as
	// "instagram" for Post Directly to Instagram, whose queue is a tab of
	// the Instagram page. While any of them is off, this one is off too,
	// whatever its own switch says (see On). May be nil.
	Requires []string
	// NeedsLLM marks a plugin that is an LLM feature as a whole, such as
	// Hermes, which sends the prompts to an LLM: while the LLM features are
	// off in Settings, it's off too, whatever its own switch says. A plugin
	// with only some LLM features leaves this false and adds those routes
	// with Router.HandleLLM instead.
	NeedsLLM bool
	// Routes adds the plugin's routes to r. It's called once at start-up,
	// whether the plugin is on or not; r answers 404 for them while it's off.
	// May be nil.
	Routes func(r *Router, s Services)
	// Timeouts is how long the BFF waits for the plugin's slow routes, by
	// path prefix, such as "/instagram/queue/": 2 * time.Minute. Every other
	// route gets the backend's default (GET /timeouts).
	Timeouts map[string]time.Duration
	// Start runs the plugin's background work, such as posting a queue on a
	// schedule, until ctx ends. It's called once at start-up, in its own
	// goroutine, whether the plugin is on or not, so it should check
	// s.Enabled before each piece of work. May be nil.
	Start func(ctx context.Context, s Services)
	// DataKinds are the kinds of photo data file the plugin keeps, which
	// Commit combines like the host's own (see DataKind). May be nil.
	DataKinds []DataKind
	// DataFolders are folders of the photo data the host keeps but the
	// plugin's pages fill, such as "albums" for the Albums plugin, whose
	// files count as the plugin's data on the Plugins settings page next to
	// its DataKinds' files. May be nil.
	DataFolders []string
	// AlbumFields are the keys of an album file the plugin's pages fill, such
	// as Site Spotlight's "spotlightZones": the only ones Services.Albums
	// lets the plugin set. May be nil.
	AlbumFields []string
	// PhotoFields are the keys of a photo file the plugin's pages fill, such
	// as Quality Check's "reEdit": a photo with a value under one
	// counts as the plugin's data on the Plugins settings page. May be nil.
	PhotoFields []string
	// FieldRules writes over the EXIF values of the photos' fields, such as a
	// camera's full name, from the plugin's own data files: on new photos as
	// their EXIF is read, and on saved ones through Update Data and the Photo
	// page. While the plugin is off, new photos keep their EXIF values and the
	// fields its rules already changed in saved photos keep their value. May
	// be nil.
	FieldRules FieldRules
	// TakenNames is the names a new album, tag or genre can't have while the
	// plugin is on, such as Metadata Groups' group names, each with why, as a
	// clause such as "a metadata group has that name". It's given the
	// plugin's own data files (its DataKinds), by folder, as the next Commit
	// will have them. May be nil.
	TakenNames func(files map[string][]json.RawMessage) map[string]string
	// Commit runs at every Commit, before the kinds are combined, whether the
	// plugin is on or off, since its files are combined either way. It's
	// given the photo data as that Commit will have it (CommitView), and
	// answers the plugin's own files to write again first and the files it
	// bakes for the portfolio (CommitResult), such as the Trips plugin's
	// automatic trip lines and the trip lines' map. An error stops the
	// Commit with nothing committed. May be nil.
	Commit func(view CommitView) (CommitResult, error)
	// PhotoSaved runs after a new photo's file is saved on the Photo page or
	// in Bulk Upload, while the plugin is on, given the file as saved, such
	// as to put it in a compare group with the photos it looks like. What it
	// returns goes in the save's answer under "plugins" → <ID>, for the
	// plugin's own part of the page to show; nil leaves it out. An error is
	// logged and leaves it out too, since the photo is saved already. May be
	// nil.
	PhotoSaved func(ctx context.Context, s Services, photo json.RawMessage) (any, error)
}

// Services is what the be-pipeline hands each plugin.
type Services struct {
	// Enabled reports whether the plugin is switched on right now.
	Enabled func() bool
	// LLMEnabled reports whether the LLM features are on right now
	// (Settings → LLM features), for a plugin's background work or a route
	// that does more than its LLM part; routes that are only an LLM feature
	// are added with Router.HandleLLM, which checks it for them.
	LLMEnabled func() bool
	// Logger writes the backend's log lines, tagged with the plugin's ID.
	Logger *slog.Logger
	// Settings keeps the plugin's own settings in the settings file.
	Settings SettingsStore
	// Photos cuts and stores images from the photos in R2.
	Photos Photos
	// Pictures puts pictures uploaded from the pipeline in R2.
	Pictures Pictures
	// Data saves the plugin's own data files (its DataKinds) as changes
	// waiting for Commit.
	Data Data
	// Albums sets the plugin's AlbumFields in the host's album files, as
	// changes waiting for Commit.
	Albums Albums
	// Places makes places, gives photos their places and writes location
	// names in the host's place and photo files, as changes waiting for
	// Commit.
	Places Places
	// PhotoGroups reads the photo files and saves the plugin's groups that
	// list their photos, such as tags.
	PhotoGroups PhotoGroups
	// GitHub reads the GitHub repository from Settings, such as the commits
	// on its base branch.
	GitHub GitHub
	// Dir is a folder next to the settings file for the plugin's own files,
	// such as a queue. It may not exist yet; "" when the backend keeps no
	// files, as in tests.
	Dir string
}

// Router adds a plugin's routes to the backend, answering 404 for them while
// the plugin is off.
type Router struct {
	mux     *http.ServeMux
	id      string
	enabled func() bool
	llm     func() bool
}

// NewRouter is the Router the be-pipeline hands the plugin with this id,
// adding its routes to mux and asking enabled before each request. Its LLM
// features are on until WithLLM says otherwise.
func NewRouter(mux *http.ServeMux, id string, enabled func() bool) *Router {
	return &Router{mux: mux, id: id, enabled: enabled, llm: func() bool { return true }}
}

// WithLLM has the routes added with HandleLLM ask llm before each request
// whether the LLM features are on.
func (r *Router) WithLLM(llm func() bool) *Router {
	r.llm = llm
	return r
}

// LLMOffMessage is the message a route that's an LLM feature answers while
// the LLM features are off.
const LLMOffMessage = "LLM features are off. Turn them on in Settings → LLM features."

// HandleLLM adds a route that is an LLM feature, such as one that picks
// photos for a prompt, reads an LLM's answer or saves what it suggested. It
// works like HandleFunc, and answers 403 while the LLM features are off in
// Settings, so switching them off stops the feature in the backend too, not
// only on the page. pnpm check llm-switch fails on a route that reads an
// LLM's answer or picks photos for a prompt without it.
func (r *Router) HandleLLM(pattern string, h http.HandlerFunc) {
	r.HandleFunc(pattern, func(w http.ResponseWriter, req *http.Request) {
		if !r.llm() {
			WriteError(w, http.StatusForbidden, LLMOffMessage)
			return
		}
		h(w, req)
	})
}

// HandleFunc adds a route, such as "GET /instagram/queue". Its path must
// start with /<ID>, so two plugins never claim the same path; anything else
// panics at start-up.
func (r *Router) HandleFunc(pattern string, h http.HandlerFunc) {
	if !ownsPattern(r.id, pattern) {
		panic(fmt.Sprintf("plugin %q: route %q must be \"METHOD /%s/…\"", r.id, pattern, r.id))
	}
	r.mux.HandleFunc(pattern, func(w http.ResponseWriter, req *http.Request) {
		if !r.enabled() {
			w.Header().Set("Content-Type", "application/json")
			w.WriteHeader(http.StatusNotFound)
			_, _ = fmt.Fprintf(w, "{\"message\":%q}\n", "The "+r.id+" plugin is off. Turn it on in Settings → Plugins.")
			return
		}
		h(w, req)
	})
}

// ownsPattern reports whether pattern is "METHOD /<id>" or "METHOD /<id>/…".
func ownsPattern(id, pattern string) bool {
	_, path, ok := strings.Cut(pattern, " ")
	return ok && (path == "/"+id || strings.HasPrefix(path, "/"+id+"/"))
}

// kebab is a plugin ID: lowercase words joined by hyphens.
var kebab = regexp.MustCompile(`^[a-z0-9]+(-[a-z0-9]+)*$`)

// IsKebab reports whether id is lowercase words joined by hyphens, as the
// IDs of plugins, albums and spotlight zones are, such as "grid-header".
func IsKebab(id string) bool {
	return kebab.MatchString(id)
}

var (
	mu         sync.Mutex
	registered []Plugin
)

// Register adds a plugin. Call it from the plugin package's init function.
// It panics on an ID that isn't kebab-case or is already registered, so a
// mistake stops the backend at start-up rather than later.
func Register(p Plugin) {
	mu.Lock()
	defer mu.Unlock()
	if !kebab.MatchString(p.ID) {
		panic(fmt.Sprintf("plugin ID %q isn't kebab-case", p.ID))
	}
	if slices.ContainsFunc(registered, func(q Plugin) bool { return q.ID == p.ID }) {
		panic(fmt.Sprintf("plugin %q is registered twice", p.ID))
	}
	registered = append(registered, p)
}

// On reports whether p is on: its own switch is on, as switchedOn says, and
// so is every plugin it Requires, and every plugin those require in turn. A
// required plugin that isn't registered counts as off.
func On(p Plugin, switchedOn func(Plugin) bool) bool {
	return on(p, switchedOn, map[string]bool{})
}

// on is On, with the IDs already being checked, so plugins that require each
// other count as off rather than looping.
func on(p Plugin, switchedOn func(Plugin) bool, checking map[string]bool) bool {
	if checking[p.ID] || !switchedOn(p) {
		return false
	}
	checking[p.ID] = true
	for _, id := range p.Requires {
		q, ok := find(id)
		if !ok || !on(q, switchedOn, checking) {
			return false
		}
	}
	return true
}

// find is the registered plugin with this ID.
func find(id string) (Plugin, bool) {
	mu.Lock()
	defer mu.Unlock()
	i := slices.IndexFunc(registered, func(p Plugin) bool { return p.ID == id })
	if i < 0 {
		return Plugin{}, false
	}
	return registered[i], true
}

// All is every registered plugin, sorted by ID.
func All() []Plugin {
	mu.Lock()
	defer mu.Unlock()
	out := slices.Clone(registered)
	slices.SortFunc(out, func(a, b Plugin) int { return strings.Compare(a.ID, b.ID) })
	return out
}
