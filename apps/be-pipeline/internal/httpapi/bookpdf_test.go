package httpapi

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"strconv"
	"strings"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/bookpdf"
)

// bookPdfMux is the PDF routes with makePdf making the PDF.
func bookPdfMux(progress *pdfProgress, makePdf makePdfFunc) *http.ServeMux {
	mux := http.NewServeMux()
	mux.HandleFunc("POST /photobooks/{id}/pdf", handleBookPdf(progress, makePdf))
	mux.HandleFunc("GET /photobooks/{id}/pdf/progress", handleBookPdfProgress(progress))
	return mux
}

func postBookPdf(t *testing.T, mux http.Handler, body string) *httptest.ResponseRecorder {
	t.Helper()
	req := httptest.NewRequestWithContext(t.Context(), http.MethodPost, "/photobooks/korea-2026/pdf", strings.NewReader(body))
	rec := httptest.NewRecorder()
	mux.ServeHTTP(rec, req)
	return rec
}

func readBookPdfProgress(t *testing.T, mux http.Handler) bookPdfProgress {
	t.Helper()
	req := httptest.NewRequestWithContext(t.Context(), http.MethodGet, "/photobooks/korea-2026/pdf/progress", nil)
	rec := httptest.NewRecorder()
	mux.ServeHTTP(rec, req)
	var got bookPdfProgress
	if err := json.Unmarshal(rec.Body.Bytes(), &got); err != nil {
		t.Fatal(err)
	}
	return got
}

func TestBookPdfSendsThePdfAndReportsProgress(t *testing.T) {
	progress := newPdfProgress()
	var mux *http.ServeMux
	var during bookPdfProgress
	mux = bookPdfMux(progress, func(_ context.Context, html string, pages int, w io.Writer, report func(bookpdf.Progress)) error {
		if html != "<p>pages</p>" || pages != 72 {
			t.Errorf("got %q and %d pages", html, pages)
		}
		report(bookpdf.Progress{Step: bookpdf.StepPhotos, Done: 3, Total: 90})
		during = readBookPdfProgress(t, mux)
		_, err := io.WriteString(w, "%PDF-1.4 book")
		return err
	})
	rec := postBookPdf(t, mux, `{"html":"<p>pages</p>","pages":72}`)
	if rec.Code != http.StatusOK || rec.Body.String() != "%PDF-1.4 book" {
		t.Fatalf("got %d %q", rec.Code, rec.Body.String())
	}
	if got := rec.Header().Get("Content-Disposition"); got != "attachment; filename=korea-2026.pdf" {
		t.Errorf("Content-Disposition %q", got)
	}
	if got := rec.Header().Get("Content-Type"); got != "application/pdf" {
		t.Errorf("Content-Type %q", got)
	}
	want := bookPdfProgress{Running: true, Progress: bookpdf.Progress{Step: bookpdf.StepPhotos, Done: 3, Total: 90}}
	if during != want {
		t.Errorf("progress while making %+v, want %+v", during, want)
	}
	if after := readBookPdfProgress(t, mux); after.Running {
		t.Errorf("progress after %+v, want not running", after)
	}
}

func TestBookPdfErrors(t *testing.T) {
	tests := []struct {
		name   string
		body   string
		err    error
		status int
	}{
		{"no Chrome", `{"html":"x","pages":1}`, bookpdf.ErrNoChrome, http.StatusServiceUnavailable},
		{"Chrome failed", `{"html":"x","pages":1}`, errors.New("crashed"), http.StatusInternalServerError},
		{"unknown field", `{"html":"x","paper":"a4"}`, nil, http.StatusBadRequest},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			mux := bookPdfMux(newPdfProgress(), func(context.Context, string, int, io.Writer, func(bookpdf.Progress)) error {
				return tt.err
			})
			if rec := postBookPdf(t, mux, tt.body); rec.Code != tt.status {
				t.Errorf("got %d %s, want %d", rec.Code, rec.Body.String(), tt.status)
			}
		})
	}
}

func TestBookPdfSetsBlurbsPageSizeAndRemovesTheFile(t *testing.T) {
	var saved string
	mux := bookPdfMux(newPdfProgress(), func(_ context.Context, _ string, _ int, w io.Writer, _ func(bookpdf.Progress)) error {
		if f, ok := w.(interface{ Name() string }); ok {
			saved = f.Name()
		}
		_, err := io.WriteString(w, "%PDF-1.4 <</Type /Page /MediaBox [0 0 836.9 792.0001]>> end")
		return err
	})
	rec := postBookPdf(t, mux, `{"html":"x","pages":1,"width":11.625,"height":11}`)
	if want := "%PDF-1.4 <</Type /Page /MediaBox [0 0 837 792       ]>> end"; rec.Code != http.StatusOK || rec.Body.String() != want {
		t.Fatalf("got %d %q, want %q", rec.Code, rec.Body.String(), want)
	}
	if got := rec.Header().Get("Content-Length"); got != strconv.Itoa(rec.Body.Len()) {
		t.Errorf("Content-Length %q for %d bytes", got, rec.Body.Len())
	}
	// Without a size, the fake writes to the temporary file itself.
	mux = bookPdfMux(newPdfProgress(), func(_ context.Context, _ string, _ int, w io.Writer, _ func(bookpdf.Progress)) error {
		saved = w.(interface{ Name() string }).Name()
		_, err := io.WriteString(w, "%PDF")
		return err
	})
	postBookPdf(t, mux, `{"html":"x","pages":1}`)
	if _, err := os.Stat(saved); !errors.Is(err, os.ErrNotExist) {
		t.Errorf("the temporary PDF %s is still there (%v)", saved, err)
	}
}
