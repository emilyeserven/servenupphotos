package posttoinstagram

import (
	"context"
	"errors"
	"io/fs"
	"os"
	"path/filepath"
	"sync"
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// ID is the plugin's folder name under plugins/, which its routes start with.
const ID = "post-to-instagram"

func init() {
	plugin.Register(plugin.Plugin{
		ID:          ID,
		Name:        "Post Directly to Instagram",
		Description: "Queues planned posts and posts them to Instagram at their time, with the token saved here.",
		Icon:        "send",
		// It was part of the pipeline before plugins, so it stays on until
		// it's switched off.
		OnByDefault: true,
		// Its queue is a tab of the Instagram plugin's page, and it queues
		// the photos that plugin plans, so it's off while that one is.
		Requires: []string{"instagram"},
		Timeouts: map[string]time.Duration{"/" + ID + "/queue/": queueTimeout},
		Routes: func(r *plugin.Router, s plugin.Services) {
			shared(s).addRoutes(r)
		},
		Start: func(ctx context.Context, s plugin.Services) {
			shared(s).scheduler.Run(ctx, time.Minute, s.Enabled)
		},
	})
}

var (
	once sync.Once
	srv  *server
)

// shared is the one server the routes and the scheduler share, so they take
// turns with the queue's file.
func shared(s plugin.Services) *server {
	once.Do(func() { srv = newServer(s) })
	return srv
}

// newServer is the plugin's routes and scheduler, built from what the
// be-pipeline hands it. The queue is kept in the plugin's folder.
func newServer(s plugin.Services) *server {
	queue := NewQueue(queuePath(s.Dir, s))
	tokens := Tokens{Settings: s.Settings}
	return &server{
		queue:     queue,
		scheduler: &Scheduler{Queue: queue, Tokens: tokens, API: NewClient(), Log: s.Logger, Now: time.Now},
		tokens:    tokens,
		photos:    s.Photos,
		log:       s.Logger,
		now:       time.Now,
	}
}

// queuePath is the queue's file in dir, moving the queue kept next to the
// settings file before plugins existed (two folders up, as
// instagram-queue.json) there first. "" keeps no file, as in tests.
func queuePath(dir string, s plugin.Services) string {
	if dir == "" {
		return ""
	}
	path := filepath.Join(dir, "queue.json")
	legacy := filepath.Join(filepath.Dir(filepath.Dir(dir)), "instagram-queue.json")
	if _, err := os.Stat(path); !errors.Is(err, fs.ErrNotExist) {
		return path
	}
	if _, err := os.Stat(legacy); err != nil {
		return path
	}
	if err := os.MkdirAll(dir, 0o700); err != nil {
		s.Logger.Error("instagram queue: couldn't make the plugin's folder", "err", err)
		return legacy
	}
	if err := os.Rename(legacy, path); err != nil {
		s.Logger.Error("instagram queue: couldn't move the queue into the plugin's folder", "err", err)
		return legacy
	}
	return path
}
