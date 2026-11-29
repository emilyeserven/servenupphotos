package bookpdf

import (
	"fmt"
	"io"
	"math"
	"regexp"
	"strconv"
	"strings"
)

// mediaBox matches a page's size as Chrome writes it in the PDF, such as
// "/MediaBox [0 0 1921.9199 836.88]".
var mediaBox = regexp.MustCompile(`/MediaBox\s*\[\s*0\s+0\s+[0-9.]+\s+[0-9.]+\s*\]`)

// pageSizeTail is how many bytes PageSizeWriter holds back from the end of
// what it's given, in case a page's size starts there and ends in the next
// part; far longer than any size Chrome writes.
const pageSizeTail = 256

// PageSizeWriter writes a PDF Chrome made on to another writer with every
// page set to a width by height points exactly, a part at a time, so a PDF of
// several gigabytes (one holding every photo's original JPEG) never has to be
// held in memory whole. Chrome rounds a page's size to its own units, so a
// page asked for at 11.625 in comes out about 0.002 in short, and a printer
// such as Blurb asks for the size to the thousandth. Each size is rewritten in
// place, padded with spaces to the bytes it had so the PDF's table of where
// each part starts still holds; one with too few bytes to fit the new numbers
// is left as Chrome wrote it. Call Flush after the last Write.
//
// > Frontend analogy: like patching a value in a minified bundle without
// changing its length, so its source map's offsets still line up, done in a
// TransformStream as the bundle downloads instead of after.
type PageSizeWriter struct {
	w   io.Writer
	box string
	// held is the end of what was written, not yet passed on.
	held []byte
}

// NewPageSizeWriter is a PageSizeWriter writing to w with each page width by
// height points.
func NewPageSizeWriter(w io.Writer, width, height float64) *PageSizeWriter {
	return &PageSizeWriter{w: w, box: fmt.Sprintf("/MediaBox [0 0 %s %s", points(width), points(height))}
}

// Write passes p on with its page sizes set, holding back its last few bytes
// until the next Write or Flush.
func (s *PageSizeWriter) Write(p []byte) (int, error) {
	s.held = append(s.held, p...)
	buf := s.held
	cut := len(buf) - pageSizeTail
	if cut <= 0 {
		s.held = buf
		return len(p), nil
	}
	for _, m := range mediaBox.FindAllIndex(buf, -1) {
		if m[0] >= cut {
			break
		}
		s.setSize(buf[m[0]:m[1]])
		cut = max(cut, m[1])
	}
	if _, err := s.w.Write(buf[:cut]); err != nil {
		return 0, err
	}
	s.held = append([]byte(nil), buf[cut:]...)
	return len(p), nil
}

// Flush passes on the bytes held back, with their page sizes set.
func (s *PageSizeWriter) Flush() error {
	for _, m := range mediaBox.FindAllIndex(s.held, -1) {
		s.setSize(s.held[m[0]:m[1]])
	}
	_, err := s.w.Write(s.held)
	s.held = nil
	return err
}

// setSize rewrites old, one page's size, to the box's in place, when it fits.
func (s *PageSizeWriter) setSize(old []byte) {
	if len(s.box)+1 > len(old) {
		return
	}
	copy(old, s.box+strings.Repeat(" ", len(old)-len(s.box)-1)+"]")
}

// points writes n to the thousandth of a point, without trailing zeros.
func points(n float64) string {
	return strconv.FormatFloat(math.Round(n*1000)/1000, 'f', -1, 64)
}
