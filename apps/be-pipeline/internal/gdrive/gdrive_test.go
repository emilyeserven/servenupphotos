package gdrive

import (
	"errors"
	"io"
	"net/http"
	"net/http/httptest"
	"reflect"
	"testing"
)

func TestParseLink(t *testing.T) {
	tests := []struct {
		link string
		want Link
		ok   bool
	}{
		{"https://drive.google.com/drive/folders/1AbCdEfGhIjKlMn?usp=sharing", Link{ID: "1AbCdEfGhIjKlMn", Folder: true}, true},
		{"https://drive.google.com/drive/u/0/folders/1AbCdEfGhIjKlMn", Link{ID: "1AbCdEfGhIjKlMn", Folder: true}, true},
		{" https://drive.google.com/file/d/1Zy-x_wVuTsRqP/view?usp=drive_link ", Link{ID: "1Zy-x_wVuTsRqP"}, true},
		{"https://drive.google.com/open?id=1Zy-x_wVuTsRqP", Link{ID: "1Zy-x_wVuTsRqP"}, true},
		{"https://drive.google.com/uc?export=download&id=1Zy-x_wVuTsRqP", Link{ID: "1Zy-x_wVuTsRqP"}, true},
		{"https://example.com/drive/folders/1AbCdEfGhIjKlMn", Link{}, false},
		{"https://drive.google.com/drive/my-drive", Link{}, false},
		{"not a link", Link{}, false},
	}
	for _, tt := range tests {
		got, err := ParseLink(tt.link)
		if (err == nil) != tt.ok || got != tt.want {
			t.Errorf("ParseLink(%q) = %+v, %v; want %+v, ok %v", tt.link, got, err, tt.want, tt.ok)
		}
	}
}

// folderPage is an embedded folder view as Drive serves it, cut down.
const folderPage = `<html><body><div class="flip-entries">
<div class="flip-entry" id="entry-1PhotoAAAAAAA" tabindex="0" role="link"><div class="flip-entry-info"><a href="https://drive.google.com/file/d/1PhotoAAAAAAA/view?usp=drive_web" target="_blank"><div class="flip-entry-title">DSCF4800.jpg</div></a></div></div>
<div class="flip-entry" id="entry-1NotesAAAAAAA" tabindex="0" role="link"><div class="flip-entry-info"><a href="https://drive.google.com/file/d/1NotesAAAAAAA/view?usp=drive_web"><div class="flip-entry-title">notes &amp; ideas.txt</div></a></div></div>
<div class="flip-entry" id="entry-1RawAAAAAAAAA" tabindex="0" role="link"><div class="flip-entry-info"><a href="https://drive.google.com/drive/folders/1RawAAAAAAAAA"><div class="flip-entry-title">Raw.jpg</div></a></div></div>
<div class="flip-entry" id="entry-1PhotoBBBBBBB" tabindex="0" role="link"><div class="flip-entry-info"><a href="https://drive.google.com/file/d/1PhotoBBBBBBB/view"><div class="flip-entry-title">DSCF4901.JPEG</div></a></div></div>
</div></body></html>`

// fakeDrive stands in for Drive's folder view and downloads.
func fakeDrive(t *testing.T) *Client {
	t.Helper()
	mux := http.NewServeMux()
	mux.HandleFunc("GET /embeddedfolderview", func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.Query().Get("id") {
		case "1FolderAAAAAAA":
			_, _ = io.WriteString(w, folderPage)
		case "1PrivateAAAAAA":
			_, _ = io.WriteString(w, `<html><body>Sign in to continue to Google Drive</body></html>`)
		default:
			http.NotFound(w, r)
		}
	})
	mux.HandleFunc("GET /download", func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Query().Get("confirm") != "t" {
			t.Errorf("download asked without confirm=t: %s", r.URL)
		}
		switch r.URL.Query().Get("id") {
		case "1PhotoAAAAAAA":
			w.Header().Set("Content-Type", "image/jpeg")
			w.Header().Set("Content-Disposition", `attachment; filename="DSCF4800.jpg"`)
			_, _ = io.WriteString(w, "\xff\xd8\xff jpeg")
		case "1PrivateAAAAAA":
			w.Header().Set("Content-Type", "text/html; charset=utf-8")
			_, _ = io.WriteString(w, "<html>Sign in</html>")
		default:
			http.NotFound(w, r)
		}
	})
	srv := httptest.NewServer(mux)
	t.Cleanup(srv.Close)
	return &Client{FolderURL: srv.URL + "/embeddedfolderview", DownloadURL: srv.URL + "/download", HTTP: srv.Client()}
}

func TestFilesFolder(t *testing.T) {
	got, err := fakeDrive(t).Files(t.Context(), "https://drive.google.com/drive/folders/1FolderAAAAAAA?usp=sharing")
	if err != nil {
		t.Fatal(err)
	}
	want := Listing{
		Files:   []File{{ID: "1PhotoAAAAAAA", Name: "DSCF4800.jpg"}, {ID: "1PhotoBBBBBBB", Name: "DSCF4901.JPEG"}},
		Skipped: []string{"notes & ideas.txt", "Raw.jpg (folder)"},
	}
	if !reflect.DeepEqual(got, want) {
		t.Errorf("Files = %+v; want %+v", got, want)
	}
}

func TestFilesOneFile(t *testing.T) {
	got, err := fakeDrive(t).Files(t.Context(), "https://drive.google.com/file/d/1PhotoAAAAAAA/view")
	if err != nil {
		t.Fatal(err)
	}
	want := Listing{Files: []File{{ID: "1PhotoAAAAAAA", Name: "DSCF4800.jpg"}}, Skipped: []string{}}
	if !reflect.DeepEqual(got, want) {
		t.Errorf("Files = %+v; want %+v", got, want)
	}
}

func TestFilesNotShared(t *testing.T) {
	c := fakeDrive(t)
	for _, link := range []string{
		"https://drive.google.com/drive/folders/1PrivateAAAAAA",
		"https://drive.google.com/file/d/1PrivateAAAAAA/view",
	} {
		_, err := c.Files(t.Context(), link)
		var derr *Error
		if !errors.As(err, &derr) || derr.Status != http.StatusForbidden || derr.Message != sharedMessage {
			t.Errorf("Files(%q) error = %v; want the not shared message", link, err)
		}
	}
	_, err := c.Files(t.Context(), "https://drive.google.com/drive/folders/1MissingAAAAAA")
	var derr *Error
	if !errors.As(err, &derr) || derr.Status != http.StatusNotFound {
		t.Errorf("missing folder error = %v; want a 404", err)
	}
}

func TestOpen(t *testing.T) {
	d, err := fakeDrive(t).Open(t.Context(), "1PhotoAAAAAAA")
	if err != nil {
		t.Fatal(err)
	}
	defer d.Body.Close() //nolint:errcheck // test
	body, _ := io.ReadAll(d.Body)
	if d.Name != "DSCF4800.jpg" || string(body) != "\xff\xd8\xff jpeg" {
		t.Errorf("Open = %q, %q; want DSCF4800.jpg and its bytes", d.Name, body)
	}
}

func TestFileName(t *testing.T) {
	tests := map[string]string{
		`attachment; filename="DSCF4800.jpg"`:        "DSCF4800.jpg",
		`attachment; filename*=UTF-8''%E6%A1%9C.jpg`: "桜.jpg",
		`attachment; filename="../../etc/passwd"`:    "passwd",
		``: "1PhotoAAAAAAA.jpg",
	}
	for disposition, want := range tests {
		if got := fileName(disposition, "1PhotoAAAAAAA"); got != want {
			t.Errorf("fileName(%q) = %q; want %q", disposition, got, want)
		}
	}
}
