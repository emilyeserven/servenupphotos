package books

import (
	"context"
	"errors"
	"fmt"
	"io"
	"log/slog"
	"mime"
	"net/http"
	"os"
	"strconv"
	"sync"
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
	"github.com/emilyeserven/servenupphotos/plugins/books/be-pipeline/bookpdf"
)

// bookPdfTimeout bounds making one photo book's PDF: loading every page's
// photos at print size and printing them.
const bookPdfTimeout = 15 * time.Minute

// maxBookPagesBytes is the most a book's pages sent for its PDF may weigh:
// their HTML and the pipeline's style sheets.
const maxBookPagesBytes = 64 << 20

// bookPdfBody is what Save as PDF sends: the book's pages as the Book tab
// drew them.
type bookPdfBody struct {
	// HTML is a whole page holding the book's pages, with the style sheets
	// they're drawn with and an @page rule setting the paper size.
	HTML string `json:"html"`
	// Pages is how many pages the PDF has, to say while it prints.
	Pages int `json:"pages"`
	// Width and Height are the exact size each page should measure, in
	// inches, as PDF for Blurb asks for; 0 leaves Chrome's own rounding of
	// the @page size.
	Width  float64 `json:"width,omitempty"`
	Height float64 `json:"height,omitempty"`
}

// makePdfFunc prints html to a PDF of pages pages written to w, telling
// report how far it has got; bookpdf.Make in the app, a fake in tests.
type makePdfFunc func(ctx context.Context, html string, pages int, w io.Writer, report func(bookpdf.Progress)) error

// bookPdfProgress is how far a book's PDF has got; Running is false when
// none is being made.
type bookPdfProgress struct {
	Running bool `json:"running"`
	bookpdf.Progress
}

// pdfProgress keeps how far each book's PDF (or, in a second one, its spread
// images) has got, by book ID, so Save as PDF can ask while it's made.
type pdfProgress struct {
	mu     sync.Mutex
	byBook map[string]bookpdf.Progress
}

func newPdfProgress() *pdfProgress {
	return &pdfProgress{byBook: map[string]bookpdf.Progress{}}
}

func (p *pdfProgress) set(id string, pr bookpdf.Progress) {
	p.mu.Lock()
	defer p.mu.Unlock()
	p.byBook[id] = pr
}

func (p *pdfProgress) clear(id string) {
	p.mu.Lock()
	defer p.mu.Unlock()
	delete(p.byBook, id)
}

func (p *pdfProgress) get(id string) bookPdfProgress {
	p.mu.Lock()
	defer p.mu.Unlock()
	pr, ok := p.byBook[id]
	return bookPdfProgress{Running: ok, Progress: pr}
}

// handleBookPdf makes the path's photo book's PDF from the pages sent, with
// a headless Chrome, and sends it as a download named after the book.
func handleBookPdf(progress *pdfProgress, makePdf makePdfFunc) http.HandlerFunc {
	return withBody(maxBookPagesBytes, func(w http.ResponseWriter, r *http.Request, body bookPdfBody) {
		id := r.PathValue("id")
		ctx, cancel := context.WithTimeout(r.Context(), bookPdfTimeout)
		defer cancel()
		defer progress.clear(id)
		pdf, err := makePdfFile(ctx, makePdf, body, func(pr bookpdf.Progress) { progress.set(id, pr) })
		if err != nil {
			status, message := bookPdfError(ctx, err, "the PDF", bookPdfTimeout)
			slog.Error("making a photo book's PDF failed", "book", id, "err", err)
			plugin.WriteError(w, status, message)
			return
		}
		defer removeTemp(pdf)
		sendPdf(w, id, pdf)
	})
}

// sendPdf sends the PDF made into file as a download named after the book
// id.
func sendPdf(w http.ResponseWriter, id string, file *os.File) {
	size, err := file.Seek(0, io.SeekEnd)
	if err == nil {
		_, err = file.Seek(0, io.SeekStart)
	}
	if err != nil {
		slog.Error("reading a photo book's PDF back failed", "book", id, "err", err)
		plugin.WriteError(w, http.StatusInternalServerError, "Couldn't read the PDF back from the backend's disk. Try again.")
		return
	}
	w.Header().Set("Content-Type", "application/pdf")
	w.Header().Set("Content-Length", strconv.FormatInt(size, 10))
	w.Header().Set("Content-Disposition", mime.FormatMediaType("attachment", map[string]string{"filename": id + ".pdf"}))
	if _, err := io.Copy(w, file); err != nil {
		slog.Warn("sending a photo book's PDF failed", "book", id, "err", err)
	}
}

// makePdfFile makes the PDF body asks for into a temporary file, with each
// page body.Width by body.Height inches when they're set, and returns the
// file, which the caller removes with removeTemp. The PDF holds every photo's
// original JPEG, so it can be several gigabytes: held in memory, the backend
// was stopped by the system for running out of it.
//
// > Frontend analogy: like piping a big download to a file with a stream
// instead of awaiting response.arrayBuffer().
func makePdfFile(ctx context.Context, makePdf makePdfFunc, body bookPdfBody, report func(bookpdf.Progress)) (*os.File, error) {
	file, err := os.CreateTemp("", "photo-book-*.pdf")
	if err != nil {
		return nil, fmt.Errorf("saving the PDF to the backend's disk: %w", err)
	}
	var out io.Writer = file
	var sized *bookpdf.PageSizeWriter
	if body.Width > 0 && body.Height > 0 {
		sized = bookpdf.NewPageSizeWriter(file, body.Width*72, body.Height*72)
		out = sized
	}
	err = makePdf(ctx, body.HTML, body.Pages, out, report)
	if err == nil && sized != nil {
		err = sized.Flush()
	}
	if err != nil {
		removeTemp(file)
		return nil, err
	}
	return file, nil
}

// removeTemp closes and deletes a temporary file.
func removeTemp(file *os.File) {
	_ = file.Close()
	_ = os.Remove(file.Name())
}

// bookPdfError is the status and message for err from making what, such as
// "the PDF", under ctx, which stops after limit.
func bookPdfError(ctx context.Context, err error, what string, limit time.Duration) (int, string) {
	switch {
	case errors.Is(err, bookpdf.ErrNoChrome):
		return http.StatusServiceUnavailable, "Couldn't start Chrome to make " + what + ". Install Google Chrome, or set CHROME_PATH to a Chrome or Chromium, and restart the pipeline."
	case errors.Is(ctx.Err(), context.DeadlineExceeded):
		return http.StatusGatewayTimeout, "Making " + what + " took longer than " + limit.String() + ", so it was stopped. Try again, or take some pages out."
	default:
		return http.StatusInternalServerError, "Couldn't make " + what + " (" + err.Error() + ")."
	}
}

// handleBookPdfProgress answers how far the path's photo book's PDF, or its
// spread images, have got.
func handleBookPdfProgress(progress *pdfProgress) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		plugin.WriteJSON(w, http.StatusOK, progress.get(r.PathValue("id")))
	}
}
