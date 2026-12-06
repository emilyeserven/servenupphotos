package github

import (
	"context"
	"encoding/json"
	"net/http"
	"slices"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
)

// GridViewIDs are the portfolio Grid's views, by the ?view= each is kept as,
// in the order the Grid's buttons list them.
var GridViewIDs = []string{"square", "natural", "table"}

// GridViewSwitch is whether one of the portfolio Grid's views is offered, as
// grid-views/<id>.json keeps it. A view with no file is on.
type GridViewSwitch struct {
	// ID is the view's ?view= value: "square", "natural" or "table".
	ID string `json:"id"`
	// Enabled is whether the Grid offers the view.
	Enabled bool `json:"enabled"`
}

// GridViewsResult is every Grid view's switch, as the next Commit will have
// them.
type GridViewsResult struct {
	// Views is each view's switch, in GridViewIDs' order.
	Views []GridViewSwitch `json:"views"`
}

// GridViews reads the Grid view switches as the next Commit will have them,
// with every view that has no file on.
func (c *Client) GridViews(ctx context.Context, gh settings.GitHub) (GridViewsResult, error) {
	w, perr := c.workspace(ctx, gh)
	if perr != nil {
		return GridViewsResult{}, perr
	}
	return GridViewsResult{Views: gridViewSwitches(entryData(w.entries(GridViews)))}, nil
}

// gridViewSwitches is each of GridViewIDs' switch from the kind's files,
// on when no readable file names it.
func gridViewSwitches(files []json.RawMessage) []GridViewSwitch {
	on := map[string]bool{}
	for _, f := range files {
		var s GridViewSwitch
		if json.Unmarshal(f, &s) == nil {
			on[s.ID] = s.Enabled
		}
	}
	out := make([]GridViewSwitch, len(GridViewIDs))
	for i, id := range GridViewIDs {
		enabled, saved := on[id]
		out[i] = GridViewSwitch{ID: id, Enabled: enabled || !saved}
	}
	return out
}

// SaveGridView saves whether the Grid view id is offered as
// <folder>/grid-views/<id>.json in the pending changes, so the next Commit
// takes it to the portfolio. It fails with a 404 for a view the Grid doesn't
// have.
func (c *Client) SaveGridView(ctx context.Context, gh settings.GitHub, id string, enabled bool) (EntryResult, error) {
	if !slices.Contains(GridViewIDs, id) {
		return EntryResult{}, publishErr(http.StatusNotFound, "The Grid has no view called %q.", id)
	}
	return c.SaveEntry(ctx, gh, GridViews, id, GridViewSwitch{ID: id, Enabled: enabled}, nil)
}
