package httpapi

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestSaveAppearanceRefusesALookThePortfolioCantDraw(t *testing.T) {
	const look = `{"font":"comic","radius":"small","light":{"background":"#ffffff","text":"#000000","accent":"#333333"},"dark":{"background":"#000000","text":"#ffffff","accent":"#cccccc"}}`
	mux := http.NewServeMux()
	// No settings store or GitHub client: a refused look is answered before either is used.
	mux.HandleFunc("PUT /appearance/{id}", handleSaveAppearance(nil, nil))
	for _, path := range []string{"/appearance/site", "/appearance/other"} {
		rec := httptest.NewRecorder()
		mux.ServeHTTP(rec, httptest.NewRequestWithContext(t.Context(), http.MethodPut, path, strings.NewReader(look)))
		if rec.Code != http.StatusBadRequest {
			t.Errorf("PUT %s = %d, want 400", path, rec.Code)
		}
	}
}
