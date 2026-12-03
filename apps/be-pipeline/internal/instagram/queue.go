package instagram

import (
	"encoding/json"
	"errors"
	"fmt"
	"io/fs"
	"os"
	"path/filepath"
	"sort"
	"sync"
	"time"
)

// Where a queued post stands.
const (
	// StatusQueued is waiting for its time.
	StatusQueued = "queued"
	// StatusPosting is being sent to Instagram now.
	StatusPosting = "posting"
	// StatusPosted is up on Instagram.
	StatusPosted = "posted"
	// StatusFailed couldn't be posted; Error says why, and it can be tried
	// again.
	StatusFailed = "failed"
)

// Image is the JPEG cut for Instagram, in R2.
type Image struct {
	// URL is its public link, which Instagram downloads it from.
	URL string `json:"url"`
	// Key is its object key in the bucket.
	Key    string `json:"key"`
	Width  int    `json:"width"`
	Height int    `json:"height"`
}

// Item is one post in the queue.
type Item struct {
	// ID names the queued post; the app makes it.
	ID string `json:"id"`
	// PhotoPath is the photo JSON file the post is of.
	PhotoPath string `json:"photoPath"`
	// PhotoName is the photo's name, as the app shows it.
	PhotoName string `json:"photoName"`
	// Day is the day of the photo's Instagram post, YYYY-MM-DD, so the app
	// can put the post's link on it once it's up.
	Day string `json:"day"`
	// At is when it posts.
	At      time.Time `json:"at"`
	Caption string    `json:"caption"`
	AltText string    `json:"altText"`
	// Crop is how the photo was cut to a shape Instagram takes.
	Crop Crop `json:"crop"`
	// Image is the JPEG cut from the photo's original with Crop.
	Image Image `json:"image"`
	// Status is StatusQueued, StatusPosting, StatusPosted or StatusFailed.
	Status string `json:"status"`
	// Error says why it failed, when Status is StatusFailed.
	Error string `json:"error,omitempty"`
	// Published is the post on Instagram, once it's up.
	Published *Published `json:"published,omitempty"`
	// PostedAt is when it went up.
	PostedAt *time.Time `json:"postedAt,omitempty"`
}

// ErrBusy is returned for a post that's being sent to Instagram right now,
// or has already gone up, which can't be changed or posted again.
var ErrBusy = errors.New("this post is already posting or posted")

// ErrNotFound is returned for an ID the queue doesn't have.
var ErrNotFound = errors.New("no queued post has this ID")

// Queue is the posts waiting for their time, kept in a JSON file next to the
// settings.
type Queue struct {
	path string
	mu   sync.Mutex
}

// NewQueue is the queue kept at path. The file is made on the first save.
func NewQueue(path string) *Queue {
	return &Queue{path: path}
}

// List is every post in the queue, soonest first.
func (q *Queue) List() ([]Item, error) {
	q.mu.Lock()
	defer q.mu.Unlock()
	return q.load()
}

// Get is the queued post with id.
func (q *Queue) Get(id string) (Item, error) {
	q.mu.Lock()
	defer q.mu.Unlock()
	items, err := q.load()
	if err != nil {
		return Item{}, err
	}
	if i := find(items, id); i >= 0 {
		return items[i], nil
	}
	return Item{}, ErrNotFound
}

// Put adds item, or replaces the queued post with its ID, as StatusQueued.
// A post that's posting or posted can't be replaced (ErrBusy).
func (q *Queue) Put(item Item) (Item, error) {
	item.Status, item.Error, item.Published, item.PostedAt = StatusQueued, "", nil, nil
	err := q.change(func(items []Item) ([]Item, error) {
		i := find(items, item.ID)
		if i < 0 {
			return append(items, item), nil
		}
		if busy(items[i]) {
			return nil, ErrBusy
		}
		items[i] = item
		return items, nil
	})
	return item, err
}

// Delete takes the post with id off the queue. A posted one can be taken
// off, which only forgets it; one posting now can't (ErrBusy).
func (q *Queue) Delete(id string) error {
	return q.change(func(items []Item) ([]Item, error) {
		i := find(items, id)
		if i < 0 {
			return nil, ErrNotFound
		}
		if items[i].Status == StatusPosting {
			return nil, ErrBusy
		}
		return append(items[:i], items[i+1:]...), nil
	})
}

// claimDue marks every queued post whose time has come by now as posting,
// and returns them.
func (q *Queue) claimDue(now time.Time) ([]Item, error) {
	var claimed []Item
	err := q.change(func(items []Item) ([]Item, error) {
		for i, it := range items {
			if it.Status == StatusQueued && !it.At.After(now) {
				items[i].Status = StatusPosting
				claimed = append(claimed, items[i])
			}
		}
		return items, nil
	})
	return claimed, err
}

// claim marks the post with id as posting, whatever its time, unless it's
// posting or posted already.
func (q *Queue) claim(id string) (Item, error) {
	var claimed Item
	err := q.change(func(items []Item) ([]Item, error) {
		i := find(items, id)
		if i < 0 {
			return nil, ErrNotFound
		}
		if busy(items[i]) {
			return nil, ErrBusy
		}
		items[i].Status, items[i].Error = StatusPosting, ""
		claimed = items[i]
		return items, nil
	})
	return claimed, err
}

// finish records how posting id went: up as published, or failed with err.
func (q *Queue) finish(id string, published Published, err error, at time.Time) (Item, error) {
	var out Item
	cerr := q.change(func(items []Item) ([]Item, error) {
		i := find(items, id)
		if i < 0 {
			return nil, ErrNotFound
		}
		if err != nil {
			items[i].Status, items[i].Error = StatusFailed, err.Error()
		} else {
			items[i].Status, items[i].Published, items[i].PostedAt = StatusPosted, &published, &at
		}
		out = items[i]
		return items, nil
	})
	return out, cerr
}

// interruptedMessage is the Error of a post the backend stopped while it was
// sending, which may or may not have gone up.
const interruptedMessage = "The backend stopped while this was posting. Check Instagram before trying again, so it doesn't post twice."

// recover marks posts left posting when the backend last stopped as failed,
// since there's no telling whether they went up.
func (q *Queue) recover() error {
	return q.change(func(items []Item) ([]Item, error) {
		for i := range items {
			if items[i].Status == StatusPosting {
				items[i].Status, items[i].Error = StatusFailed, interruptedMessage
			}
		}
		return items, nil
	})
}

func busy(it Item) bool { return it.Status == StatusPosting || it.Status == StatusPosted }

func find(items []Item, id string) int {
	for i, it := range items {
		if it.ID == id {
			return i
		}
	}
	return -1
}

// change loads the queue, applies edit and saves what it returns.
func (q *Queue) change(edit func([]Item) ([]Item, error)) error {
	q.mu.Lock()
	defer q.mu.Unlock()
	items, err := q.load()
	if err != nil {
		return err
	}
	items, err = edit(items)
	if err != nil {
		return err
	}
	return q.save(items)
}

func (q *Queue) load() ([]Item, error) {
	items := []Item{}
	b, err := os.ReadFile(q.path)
	if errors.Is(err, fs.ErrNotExist) {
		return items, nil
	}
	if err != nil {
		return nil, fmt.Errorf("read the Instagram queue: %w", err)
	}
	if err := json.Unmarshal(b, &items); err != nil {
		return nil, fmt.Errorf("parse the Instagram queue: %w", err)
	}
	sort.SliceStable(items, func(i, j int) bool { return items[i].At.Before(items[j].At) })
	return items, nil
}

// save writes to a temp file and renames it over the old one, so a crash
// mid-write never leaves half a queue.
func (q *Queue) save(items []Item) error {
	dir := filepath.Dir(q.path)
	if err := os.MkdirAll(dir, 0o700); err != nil {
		return fmt.Errorf("create the Instagram queue's folder: %w", err)
	}
	b, err := json.MarshalIndent(items, "", "  ")
	if err != nil {
		return fmt.Errorf("encode the Instagram queue: %w", err)
	}
	tmp, err := os.CreateTemp(dir, ".instagram-queue-*.json")
	if err != nil {
		return fmt.Errorf("write the Instagram queue: %w", err)
	}
	defer os.Remove(tmp.Name()) //nolint:errcheck // no-op after a successful rename
	if _, err := tmp.Write(b); err != nil {
		tmp.Close() //nolint:errcheck,gosec // already failing
		return fmt.Errorf("write the Instagram queue: %w", err)
	}
	if err := tmp.Close(); err != nil {
		return fmt.Errorf("write the Instagram queue: %w", err)
	}
	if err := os.Rename(tmp.Name(), q.path); err != nil {
		return fmt.Errorf("replace the Instagram queue: %w", err)
	}
	return nil
}
