package tags

import (
	"context"
	"net/http"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// BulkTagPick is the photos Bulk tagging picked to tag together, or only
// the counts before anything is picked.
type BulkTagPick struct {
	// Branch is where the next Commit commits, and PullRequest the open
	// photo data pull request, or nil.
	Branch      string              `json:"branch"`
	PullRequest *plugin.PullRequest `json:"pullRequest"`
	// PhotoFiles is how many photo files there are.
	PhotoFiles int `json:"photoFiles"`
	// Untagged is how many readable photo files have no tags.
	Untagged int                  `json:"untagged"`
	Photos   []plugin.PickedPhoto `json:"photos"`
}

// handleUntagged says how many photo files there are and how many have no
// tags, as the next Commit will have them, without picking any, for Bulk
// tagging to show before anything is picked.
func (s *server) handleUntagged(w http.ResponseWriter, r *http.Request) {
	step(w, r, maxBody, "Couldn't count the photos without tags.", func(ctx context.Context, _ struct{}) (any, error) {
		scan, err := s.groups.Scan(ctx)
		if err != nil {
			return nil, err
		}
		out := BulkTagPick{Branch: scan.Branch, PullRequest: scan.PullRequest, PhotoFiles: len(scan.Files), Photos: []plugin.PickedPhoto{}}
		for _, p := range readablePhotos(scan) {
			if len(p.tags) == 0 {
				out.Untagged++
			}
		}
		return out, nil
	})
}

// handlePick picks up to the asked number of photos without tags (1 to 50,
// 5 when unset, no limit with all) to tag together, leaving out the photos
// already shown: the first by path and the ones most like it, or with any
// the first ones by path.
func (s *server) handlePick(w http.ResponseWriter, r *http.Request) {
	step(w, r, maxBody, "Couldn't pick the photos.", func(ctx context.Context, opts plugin.PickOptions) (any, error) {
		pick, err := s.groups.Pick(ctx, Kind.Folder, opts)
		if err != nil {
			return nil, err
		}
		if len(pick.Photos) == 0 {
			return nil, failf(http.StatusNotFound, "There are no more photos without tags to pick from. Start over to pick from every one again.")
		}
		return BulkTagPick{Branch: pick.Branch, PullRequest: pick.PullRequest, PhotoFiles: pick.PhotoFiles, Untagged: pick.Without, Photos: pick.Photos}, nil
	})
}

// bulkTagAnswerBody is the body of a Bulk tagging preview: the picked photos
// and the LLM's answer pasted for them.
type bulkTagAnswerBody struct {
	Paths  []string `json:"paths"`
	Answer string   `json:"answer"`
}

// handlePreviewBulk reads the LLM's pasted answer for the picked photos and
// says which tags each would get, without saving anything.
func (s *server) handlePreviewBulk(w http.ResponseWriter, r *http.Request) {
	step(w, r, maxBody, "Couldn't read the answer.", func(ctx context.Context, req bulkTagAnswerBody) (any, error) {
		return s.previewBulkTags(ctx, req.Paths, req.Answer)
	})
}

// handleApplyBulk makes the reviewed new tags and adds the tags to each
// photo, as changes waiting for Commit.
func (s *server) handleApplyBulk(w http.ResponseWriter, r *http.Request) {
	step(w, r, maxBody, "Couldn't save the tags.", func(ctx context.Context, bulk BulkTags) (any, error) {
		return s.applyBulkTags(ctx, bulk)
	})
}
