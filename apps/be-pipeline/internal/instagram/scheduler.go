package instagram

import (
	"context"
	"log/slog"
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
)

// tokenRefreshAge is how old a token gets before the scheduler refreshes
// it: well inside its 60 days, and past the one day Instagram waits before
// it refreshes one.
const tokenRefreshAge = 7 * 24 * time.Hour

// postTimeout bounds posting one photo: Instagram's three steps and its wait
// to read the photo.
const postTimeout = 2 * time.Minute

// PostTimeout is how long Post may take, for the HTTP route that calls it.
const PostTimeout = postTimeout

// Tokens is where the scheduler reads the Instagram token and saves a
// refreshed one: the settings store.
type Tokens interface {
	Instagram() (settings.Instagram, error)
	RefreshInstagramToken(old, refreshed string, at time.Time) error
}

// Scheduler posts the queue's posts when their time comes.
type Scheduler struct {
	Queue  *Queue
	Tokens Tokens
	API    *Client
	// Now is the time; time.Now outside tests.
	Now func() time.Time
	// lastRefresh is when a token refresh was last tried, so a failing one
	// is tried once a day, not every minute.
	lastRefresh time.Time
}

// Run marks posts left posting by the last run as failed, then once a minute
// until ctx ends, refreshes the token when it's due and posts every queued
// post whose time has come. A post that was due while the backend was off
// goes up as soon as it starts.
func (s *Scheduler) Run(ctx context.Context, every time.Duration) {
	if err := s.Queue.recover(); err != nil {
		slog.Error("instagram queue: recover failed", "err", err)
	}
	tick := time.NewTicker(every)
	defer tick.Stop()
	for {
		s.refreshToken(ctx)
		s.PostDue(ctx)
		select {
		case <-ctx.Done():
			return
		case <-tick.C:
		}
	}
}

// PostDue posts every queued post whose time has come, one after another.
func (s *Scheduler) PostDue(ctx context.Context) {
	due, err := s.Queue.claimDue(s.Now())
	if err != nil {
		slog.Error("instagram queue: read failed", "err", err)
		return
	}
	for _, it := range due {
		if _, err := s.send(ctx, it); err != nil {
			slog.Warn("instagram post failed", "id", it.ID, "photo", it.PhotoPath, "err", err)
		}
	}
}

// Post posts the queued post with id now, whatever its time: Post now, or
// Try again after a failure. It returns the post as it ends up, failed
// with its Error or posted. ErrBusy means it's posting or posted already.
func (s *Scheduler) Post(ctx context.Context, id string) (Item, error) {
	it, err := s.Queue.claim(id)
	if err != nil {
		return Item{}, err
	}
	return s.send(ctx, it)
}

// send publishes a claimed post and records how it went.
func (s *Scheduler) send(ctx context.Context, it Item) (Item, error) {
	ctx, cancel := context.WithTimeout(ctx, postTimeout)
	defer cancel()
	published, err := s.publish(ctx, it)
	out, ferr := s.Queue.finish(it.ID, published, err, s.Now())
	if ferr != nil {
		return Item{}, ferr
	}
	return out, nil
}

func (s *Scheduler) publish(ctx context.Context, it Item) (Published, error) {
	cfg, err := s.Tokens.Instagram()
	if err != nil {
		return Published{}, &Error{Message: "Couldn't read the settings. Check that the backend can read its settings folder."}
	}
	if cfg.Token == "" {
		return Published{}, &Error{Message: "Save an Instagram token in Settings first."}
	}
	return s.API.Publish(ctx, cfg.Token, Post{ImageURL: it.Image.URL, Caption: it.Caption, AltText: it.AltText})
}

// refreshToken swaps the token for a fresh one once it's tokenRefreshAge
// old, trying at most once a day.
func (s *Scheduler) refreshToken(ctx context.Context) {
	now := s.Now()
	if now.Sub(s.lastRefresh) < 24*time.Hour {
		return
	}
	cfg, err := s.Tokens.Instagram()
	if err != nil || cfg.Token == "" {
		return
	}
	saved, err := time.Parse(time.RFC3339, cfg.TokenSavedAt)
	if err == nil && now.Sub(saved) < tokenRefreshAge {
		return
	}
	s.lastRefresh = now
	refreshed, err := s.API.Refresh(ctx, cfg.Token)
	if err != nil {
		slog.Warn("instagram token refresh failed", "err", err)
		return
	}
	if err := s.Tokens.RefreshInstagramToken(cfg.Token, refreshed, now); err != nil {
		slog.Error("instagram token refresh: save failed", "err", err)
	}
}
