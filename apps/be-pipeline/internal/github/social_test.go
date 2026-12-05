package github

import (
	"encoding/json"
	"testing"
)

func TestSetTopLevel(t *testing.T) {
	tests := []struct {
		name, content, value, want string
	}{
		{"replaces a value", "{\n  \"file\": \"a.jpg\",\n  \"placeName\": null,\n  \"images\": {}\n}\n", `"2026-10-22"`,
			"{\n  \"file\": \"a.jpg\",\n  \"placeName\": \"2026-10-22\",\n  \"images\": {}\n}\n"},
		{"replaces a value after nested ones", `{"images":{"placeName":"x"},"list":[1,{"a":2}],"placeName":"2026-01-01"}`, `null`,
			`{"images":{"placeName":"x"},"list":[1,{"a":2}],"placeName":null}`},
		{"adds a missing key", "{\n  \"file\": \"a.jpg\",\n  \"images\": {\n    \"full\": null\n  }\n}\n", `"2026-10-22"`,
			"{\n  \"file\": \"a.jpg\",\n  \"images\": {\n    \"full\": null\n  },\n  \"placeName\": \"2026-10-22\"\n}\n"},
		{"adds to an empty object", `{}`, `null`, "{\n  \"placeName\": null\n}"},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := setTopLevel([]byte(tt.content), "placeName", []byte(tt.value))
			if err != nil {
				t.Fatalf("setTopLevel() error = %v", err)
			}
			if string(got) != tt.want {
				t.Errorf("setTopLevel() =\n%s\nwant\n%s", got, tt.want)
			}
			if !json.Valid(got) {
				t.Errorf("setTopLevel() = %s, not valid JSON", got)
			}
		})
	}
	for _, bad := range []string{`[]`, `{"placeName": {"day": 1}}`, `{"a":`} {
		if _, err := setTopLevel([]byte(bad), "placeName", []byte(`null`)); err == nil {
			t.Errorf("setTopLevel(%s) error = nil, want one", bad)
		}
	}
}

// photoB and photoC are photo files.
const (
	photoB = `{"file":"B.jpg","title":"Bee","gpsPosition":null,"createDate":"2026:05:16 15:24:10","isSocialMediaEligible":true,"images":{"thumbnail":null,"small":"https://cdn.example.com/B-small.webp","thumbnailcrop":{"x":1,"y":2,"size":3,"outputSize":500}}}`
	photoC = `{"file":"C.jpg","gpsPosition":"1 deg N","createDate":null,"images":{}}`
)

func TestSocialCalendar(t *testing.T) {
	repo := &baseURLRepo{pull: true, files: map[string]string{
		"B.json": photoB, "C.json": photoC, "broken.json": `{"file":`,
	}}
	got, err := repo.start(t).SocialCalendar(t.Context(), baseURLSettings)
	if err != nil {
		t.Fatalf("SocialCalendar() error = %v", err)
	}
	if got.Branch != prBranch || got.PullRequest == nil {
		t.Errorf("calendar = %+v, want the pull request's branch", got)
	}
	if len(got.Photos) != 2 || len(got.Unreadable) != 1 {
		t.Fatalf("photos = %+v, unreadable = %+v; want B and C, and broken.json", got.Photos, got.Unreadable)
	}
	b, c := got.Photos[0], got.Photos[1]
	if b.File != "B.jpg" || *b.Title != "Bee" || *b.Image != "https://cdn.example.com/B-small.webp" ||
		!b.IsSocialMediaEligible || b.GPSPosition != nil || *b.CreateDate != "2026:05:16 15:24:10" {
		t.Errorf("B = %+v", b)
	}
	if c.File != "C.jpg" || c.Image != nil ||
		*c.GPSPosition != "1 deg N" || c.CreateDate != nil {
		t.Errorf("C = %+v", c)
	}
}
