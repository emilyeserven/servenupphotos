package plugin

import (
	"math/bits"
	"strconv"
)

// NearDuplicateBits is the most bits two perceptual hashes may differ by for
// their photos to count as near duplicates. Unrelated photos differ by about
// 32 of the 64.
const NearDuplicateBits = 10

// ParsePerceptualHash reads a photo file's perceptual hash, its
// "perceptualHash": 16 hex digits of a difference hash (the host's
// internal/phash makes them). It returns false for anything else.
func ParsePerceptualHash(s string) (uint64, bool) {
	if len(s) != 16 {
		return 0, false
	}
	hash, err := strconv.ParseUint(s, 16, 64)
	return hash, err == nil
}

// PerceptualDistance is how many bits two perceptual hashes differ by, from 0
// for the same look to 64.
//
// > Frontend analogy: like a similarity score: popcount(a ^ b).
func PerceptualDistance(a, b uint64) int {
	return bits.OnesCount64(a ^ b)
}
