package grid

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"slices"
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// ViewsKind is the Grid plugin's kind of photo data file: one switch per view,
// grid-views/<id>.json, which Commit combines into GRIDVIEWS.json for the
// portfolio's Grid to leave out the views that are off.
var ViewsKind = plugin.DataKind{Key: "gridviews", Name: "Grid view switch", Folder: ID + "-views", AllFile: "GRIDVIEWS.json"}

// ViewIDs are the portfolio Grid's views, by the ?view= each is kept as, in
// the order the Grid's buttons list them.
var ViewIDs = []string{"square", "natural", "table"}

// maxBody is the largest body the save route reads: one switch.
const maxBody = 1 << 10

// saveTimeout is how long a read or save may wait on GitHub, as the host's
// saves do.
const saveTimeout = 30 * time.Second

// ViewSwitch is whether one of the portfolio Grid's views is offered, as
// grid-views/<id>.json keeps it. A view with no file is on.
type ViewSwitch struct {
	// ID is the view's ?view= value: "square", "natural" or "table".
	ID string `json:"id"`
	// Enabled is whether the Grid offers the view.
	Enabled bool `json:"enabled"`
}

// viewsResult is the answer of GET /grid/views: every view's switch, as the
// next Commit will have them.
type viewsResult struct {
	// Views is each view's switch, in ViewIDs' order.
	Views []ViewSwitch `json:"views"`
}

// viewSwitches is each of ViewIDs' switch from the kind's files, on when no
// readable file names it.
func viewSwitches(files []json.RawMessage) []ViewSwitch {
	on := map[string]bool{}
	for _, f := range files {
		var s ViewSwitch
		if json.Unmarshal(f, &s) == nil {
			on[s.ID] = s.Enabled
		}
	}
	out := make([]ViewSwitch, len(ViewIDs))
	for i, id := range ViewIDs {
		enabled, saved := on[id]
		out[i] = ViewSwitch{ID: id, Enabled: enabled || !saved}
	}
	return out
}

// addRoutes adds the plugin's routes to r: reading the view switches and
// saving one.
func addRoutes(r *plugin.Router, data plugin.Data) {
	r.HandleFunc("GET /grid/views", handleViews(data))
	r.HandleFunc("PUT /grid/views/{id}", handleSaveView(data))
}

// handleViews answers whether each of the Grid's views is offered, as the
// next Commit will have it, with every view that has no file on.
func handleViews(data plugin.Data) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		ctx, cancel := context.WithTimeout(r.Context(), saveTimeout)
		defer cancel()
		files, err := data.List(ctx, ViewsKind.Folder)
		plugin.WriteResult(w, viewsResult{Views: viewSwitches(files)}, err, "Couldn't read the Grid view switches.")
	}
}

// handleSaveView saves whether the path's Grid view is offered as
// grid-views/<id>.json, a change waiting for Commit, so the next Commit takes
// it to the portfolio. It answers 404 for a view the Grid doesn't have.
func handleSaveView(data plugin.Data) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		id := r.PathValue("id")
		if !slices.Contains(ViewIDs, id) {
			plugin.WriteError(w, http.StatusNotFound, fmt.Sprintf("The Grid has no view called %q.", id))
			return
		}
		var body struct {
			// Enabled is whether the Grid offers the view.
			Enabled bool `json:"enabled"`
		}
		if !plugin.ReadJSON(w, r, &body, maxBody) {
			return
		}
		ctx, cancel := context.WithTimeout(r.Context(), saveTimeout)
		defer cancel()
		result, err := data.Save(ctx, ViewsKind.Folder, id, ViewSwitch{ID: id, Enabled: body.Enabled})
		plugin.WriteResult(w, result, err, "Couldn't save the Grid view switch.")
	}
}
