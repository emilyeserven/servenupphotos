package instagram

import (
	"math"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/versions"
)

// The shapes Instagram's API takes for a feed photo, width over height: from
// 4:5 (portrait) to 1.91:1 (landscape). A photo outside them, such as a 3:4
// or 2:3 portrait, is cropped to fit before it's queued.
const (
	TallestRatio = 4.0 / 5.0
	WidestRatio  = 1.91
)

// MaxWidth is the widest image Instagram keeps, in pixels; a wider one is
// scaled down to it.
const MaxWidth = 1440

// The Ratio a Crop can have.
const (
	// RatioFit keeps the photo's own shape when Instagram takes it, and
	// otherwise crops to the nearest one it takes (4:5 or 1.91:1).
	RatioFit = "fit"
	// RatioPortrait is 4:5, the tallest Instagram takes.
	RatioPortrait = "4:5"
	// RatioSquare is 1:1.
	RatioSquare = "1:1"
	// RatioLandscape is 1.91:1, the widest Instagram takes.
	RatioLandscape = "1.91:1"
)

// ratios are each Ratio but RatioFit, as width over height.
var ratios = map[string]float64{RatioPortrait: TallestRatio, RatioSquare: 1, RatioLandscape: WidestRatio}

// Crop is how a queued photo is cut to a shape Instagram takes.
type Crop struct {
	// Ratio is the shape: RatioFit (the default when empty), RatioPortrait,
	// RatioSquare or RatioLandscape.
	Ratio string `json:"ratio"`
	// Position is where the crop sits along the side that's cut, from 0
	// (the top or left edge) to 1 (the bottom or right), as CSS's
	// object-position percentages; 0.5 is the middle.
	Position float64 `json:"position"`
}

// Valid reports whether c names a Ratio it knows and a Position from 0 to 1.
func (c Crop) Valid() bool {
	_, known := ratios[c.Ratio]
	return (known || c.Ratio == RatioFit || c.Ratio == "") && c.Position >= 0 && c.Position <= 1 && !math.IsNaN(c.Position)
}

// Target is the shape, width over height, c gives a w×h photo.
func (c Crop) Target(w, h int) float64 {
	if r, ok := ratios[c.Ratio]; ok {
		return r
	}
	return min(max(float64(w)/float64(h), TallestRatio), WidestRatio)
}

// Area is the part of a w×h photo c keeps, as fractions of its width and
// height, and the size in pixels the part is scaled to: its own size, or
// MaxWidth wide when it's wider.
func (c Crop) Area(w, h int) (part versions.Part, outW, outH int) {
	target := c.Target(w, h)
	own := float64(w) / float64(h)
	part = versions.Part{Width: 1, Height: 1}
	switch {
	case own > target:
		part.Width = target / own
		part.X = c.Position * (1 - part.Width)
	case own < target:
		part.Height = own / target
		part.Y = c.Position * (1 - part.Height)
	}
	outW = min(int(math.Round(part.Width*float64(w))), MaxWidth)
	outH = int(math.Round(float64(outW) / target))
	return part, outW, outH
}
