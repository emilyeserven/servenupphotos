package posttoinstagram

import (
	"math"
	"testing"
)

func near(a, b float64) bool { return math.Abs(a-b) < 1e-9 }

func TestCropAreaCutsATallPortraitTo4x5(t *testing.T) {
	// A 3:4 portrait, 3000×4000, is taller than 4:5.
	part := Crop{Ratio: RatioFit, Position: 0.5}.Area(3000, 4000)
	w, h := part.OutWidth, part.OutHeight
	if !near(part.Width, 1) || !near(part.Height, 0.9375) || !near(part.Y, 0.03125) || part.X != 0 {
		t.Errorf("Area() part = %+v, want the middle 93.75%% of its height", part)
	}
	if w != MaxWidth || h != 1800 {
		t.Errorf("Area() size = %d×%d, want 1440×1800", w, h)
	}
}

func TestCropAreaKeepsAShapeInstagramTakes(t *testing.T) {
	part := Crop{}.Area(1200, 1000)
	w, h := part.OutWidth, part.OutHeight
	if part.Width != 1 || part.Height != 1 || w != 1200 || h != 1000 {
		t.Errorf("Area() = %+v %d×%d, want the whole photo at 1200×1000", part, w, h)
	}
}

func TestCropAreaSquareFromTheLeft(t *testing.T) {
	part := Crop{Ratio: RatioSquare, Position: 0}.Area(6000, 4000)
	w, h := part.OutWidth, part.OutHeight
	if !near(part.Width, 4000.0/6000) || part.X != 0 || w != MaxWidth || h != MaxWidth {
		t.Errorf("Area() = %+v %d×%d, want a left square at 1440×1440", part, w, h)
	}
}

func TestCropAreaWidePanoramaTo191(t *testing.T) {
	part := Crop{Position: 1}.Area(9000, 3000)
	if !near(part.Width, WidestRatio/3) || !near(part.X, 1-WidestRatio/3) {
		t.Errorf("Area() part = %+v, want the right of it at 1.91:1", part)
	}
}

func TestCropValid(t *testing.T) {
	for _, c := range []Crop{{}, {Ratio: RatioPortrait, Position: 1}, {Ratio: RatioLandscape}} {
		if !c.Valid() {
			t.Errorf("%+v.Valid() = false, want true", c)
		}
	}
	for _, c := range []Crop{{Ratio: "3:4"}, {Position: 1.5}, {Position: -0.1}, {Position: math.NaN()}} {
		if c.Valid() {
			t.Errorf("%+v.Valid() = true, want false", c)
		}
	}
}
