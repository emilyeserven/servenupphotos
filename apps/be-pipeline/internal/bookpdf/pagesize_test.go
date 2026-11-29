package bookpdf

import (
	"bytes"
	"strings"
	"testing"
)

// setPageSize writes pdf through a PageSizeWriter partSize bytes at a time.
func setPageSize(t *testing.T, pdf []byte, width, height float64, partSize int) []byte {
	t.Helper()
	var out bytes.Buffer
	s := NewPageSizeWriter(&out, width, height)
	for len(pdf) > 0 {
		n := min(partSize, len(pdf))
		if _, err := s.Write(pdf[:n]); err != nil {
			t.Fatal(err)
		}
		pdf = pdf[n:]
	}
	if err := s.Flush(); err != nil {
		t.Fatal(err)
	}
	return out.Bytes()
}

func TestPageSizeWriter(t *testing.T) {
	page := "<</Type /Page /MediaBox [0 0 1921.9199 836.88] /Parent 2 0 R>>\nendobj\n"
	// Enough pages, with photo data between them, that the sizes fall across
	// the parts written however they're cut.
	pdf := []byte(strings.Repeat(page+strings.Repeat("x", 300), 5) + "xref")
	for _, partSize := range []int{1, 7, 100, 333, 4096, len(pdf)} {
		got := setPageSize(t, pdf, 26.681*72, 11.625*72, partSize)
		if len(got) != len(pdf) {
			t.Fatalf("parts of %d: changed the PDF's length from %d to %d", partSize, len(pdf), len(got))
		}
		if n := strings.Count(string(got), "/MediaBox [0 0 1921.032 837    ]"); n != 5 {
			t.Errorf("parts of %d: %d of 5 pages set to 1921.032 × 837 in %s", partSize, n, got)
		}
	}
	// A size with too few bytes for the new numbers is left as it was.
	short := []byte("/MediaBox [0 0 1 2]")
	if got := setPageSize(t, short, 1921.032, 837, 4); string(got) != string(short) {
		t.Errorf("short size = %s, want it unchanged", got)
	}
}

func TestPageSizeWriterKeepsWhatItIsGiven(t *testing.T) {
	part := []byte(strings.Repeat("y", 300) + "/MediaBox [0 0 1921.9199 836.88]" + strings.Repeat("y", 300))
	before := string(part)
	setPageSize(t, part, 1921.032, 837, len(part))
	if string(part) != before {
		t.Error("changed the bytes passed to Write")
	}
}
