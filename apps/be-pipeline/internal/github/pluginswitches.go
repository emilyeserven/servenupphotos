package github

import (
	"context"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
)

// PluginSwitch is one plugin's switch from Settings → Plugins, as
// plugins/<id>.json keeps it for the portfolio's build.
type PluginSwitch struct {
	// ID is the plugin's ID, such as "bio".
	ID string `json:"id"`
	// Enabled is whether the plugin is on.
	Enabled bool `json:"enabled"`
}

// SavePluginSwitch saves the plugin with id's switch as
// <folder>/plugins/<id>.json in the pending changes, so the next Commit
// takes it to the portfolio, which leaves out the plugins that are off.
func (c *Client) SavePluginSwitch(ctx context.Context, gh settings.GitHub, id string, enabled bool) (EntryResult, error) {
	return c.SaveEntry(ctx, gh, PluginSwitches, id, PluginSwitch{ID: id, Enabled: enabled}, nil)
}
