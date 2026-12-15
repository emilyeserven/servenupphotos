package plugintest

import (
	"context"
	"encoding/json"
)

// Places stands in for plugin.Places: it keeps what the last GivePhotos was
// given and whether the last LocationNames was asked to apply.
type Places struct {
	// Given is what the last GivePhotos was given, or nil when it wasn't
	// called.
	Given json.RawMessage
	// Applied is whether the last LocationNames was asked to apply, and
	// Listed whether it was only asked to list.
	Applied, Listed bool
}

// GivePhotos keeps save and answers as a change.
func (p *Places) GivePhotos(_ context.Context, save json.RawMessage) (any, error) {
	p.Given = save
	return map[string]bool{"changed": true}, nil
}

// LocationNames keeps whether it was asked to apply, and answers which.
func (p *Places) LocationNames(_ context.Context, apply bool) (any, error) {
	p.Applied, p.Listed = apply, !apply
	return map[string]bool{"applied": apply}, nil
}
