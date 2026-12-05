package github

import (
	"context"
	"encoding/json"
	"strings"
	"sync"
	"testing"
)

// Two hashes 2 bits apart, as near duplicates have.
const (
	hashA     = "f0f0f0f0f0f0f0f0"
	hashANear = "f0f0f0f0f0f0f0f3"
)

// hashedPhoto is a photo file named file with hash, when it isn't empty.
func hashedPhoto(file, hash string) string {
	fields := map[string]any{"title": nil, "file": file, "images": map[string]string{
		"full": "https://photos.example.com/photos/ab-" + file,
	}}
	if hash != "" {
		fields["perceptualHash"] = hash
	}
	b, _ := json.MarshalIndent(fields, "", "  ")
	return string(b) + "\n"
}

// hashReader answers each Small version's URL with its hash in hashes, and
// fails the rest. The photos are read in parallel, so the URLs read are
// noted under a lock.
func hashReader(hashes map[string]string, read *[]string) HashReader {
	var mu sync.Mutex
	return func(_ context.Context, small string) (string, string) {
		mu.Lock()
		*read = append(*read, small)
		mu.Unlock()
		if h, ok := hashes[small]; ok {
			return h, ""
		}
		return "", "That photo isn't in the bucket anymore."
	}
}

func TestFillPerceptualHashes(t *testing.T) {
	repo := &baseURLRepo{pull: true, files: map[string]string{
		"A.json":       hashedPhoto("A.jpg", hashA),
		"B.json":       hashedPhoto("B.jpg", ""),
		"E.json":       hashedPhoto("E.jpg", ""),
		"unsel.json":   `{"id":9,"file":"U.jpg"}`,
		"broken.json":  `{"file":`,
		"nosmall.json": `{"file":"N.jpg"}`,
	}, other: map[string]string{
		"compare/doors.json": `{"id":"doors","name":"Doors","photos":[],"winners":[],"unselected":[{"id":9,"reason":""}]}`,
	}}
	var read []string
	got, err := repo.start(t).FillPerceptualHashes(t.Context(), baseURLSettings, hashReader(map[string]string{
		"https://photos.example.com/photos/ab-B-small.webp": hashANear,
	}, &read))
	if err != nil {
		t.Fatalf("FillPerceptualHashes() error = %v", err)
	}
	if got.Hashed != 1 || got.HashFailed != 2 || got.Photos != 4 {
		t.Errorf("result = %+v, want 4 photos, 1 hashed and 2 failed", got)
	}
	if len(read) != 2 {
		t.Errorf("read %v, want B's and E's Small versions", read)
	}
	staged := repo.staged(t)
	if len(staged) != 1 {
		t.Fatalf("pending = %v, want only B", staged)
	}
	if !strings.Contains(staged[photosDir+"B.json"], `"perceptualHash": "`+hashANear+`"`) {
		t.Errorf("B = %s, want its hash saved", staged[photosDir+"B.json"])
	}
}

func TestPublishSavesThePerceptualHash(t *testing.T) {
	repo := &baseURLRepo{files: map[string]string{"A.json": hashedPhoto("A.jpg", hashA)}}
	p := photo("DSC0001")
	p.PerceptualHash = ptr(hashANear)
	got, err := repo.start(t).Publish(t.Context(), baseURLSettings, p)
	if err != nil {
		t.Fatalf("Publish() error = %v", err)
	}
	if !strings.Contains(string(got.Data), `"perceptualHash": "`+hashANear+`"`) {
		t.Errorf("data = %s, want its hash", got.Data)
	}
	if staged := repo.staged(t); len(staged) != 1 {
		t.Errorf("pending = %v, want only the new photo", staged)
	}
}
