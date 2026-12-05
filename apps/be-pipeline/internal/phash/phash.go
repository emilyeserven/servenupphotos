// Package phash makes a photo's perceptual hash: a 64-bit fingerprint of
// what it looks like, so two photos that look nearly the same, such as two
// frames of a burst or a re-export, can be found by how few bits differ.
//
// > Frontend analogy: like comparing two images by squinting at them. Each
// is shrunk to a 9×8 grey blob, and each bit says whether a pixel is brighter
// than the one to its right, so small edits, crops and re-encoding barely
// change it.
package phash

import (
	"fmt"
	"image"

	"github.com/disintegration/imaging"
)

// Of is img's difference hash (dHash): img shrunk to 9×8 grey pixels, and
// one bit per pair of side-by-side pixels, set when the left one is brighter.
func Of(img image.Image) uint64 {
	small := imaging.Resize(imaging.Grayscale(img), 9, 8, imaging.Box)
	var hash uint64
	for y := range 8 {
		for x := range 8 {
			hash <<= 1
			if small.Pix[small.PixOffset(x, y)] > small.Pix[small.PixOffset(x+1, y)] {
				hash |= 1
			}
		}
	}
	return hash
}

// Format is hash as the 16 hex digits a photo file keeps it as, which
// plugin.ParsePerceptualHash reads.
func Format(hash uint64) string {
	return fmt.Sprintf("%016x", hash)
}
