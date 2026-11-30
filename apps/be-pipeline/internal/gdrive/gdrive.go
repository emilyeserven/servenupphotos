// Package gdrive reads photos from a Google Drive link shared as "Anyone with
// the link", for Bulk Upload's "From Google Drive": the JPEGs in a shared
// folder, or one shared file, and each file's bytes.
//
// It needs no Google account or API key. A folder's files are read from
// Drive's embedded folder view, the plain page Drive serves for showing a
// shared folder inside another site, and a file is downloaded from Drive's
// own download address.
package gdrive

import (
	"context"
	"errors"
	"fmt"
	"html"
	"io"
	"mime"
	"net/http"
	"net/url"
	"path"
	"regexp"
	"strings"
)

// DefaultFolderURL is where Drive's embedded folder view is served.
const DefaultFolderURL = "https://drive.google.com/embeddedfolderview"

// DefaultDownloadURL is where Drive serves a shared file's bytes.
const DefaultDownloadURL = "https://drive.usercontent.google.com/download"

// Client reads shared folders and files from Google Drive.
type Client struct {
	// FolderURL is the embedded folder view's address (DefaultFolderURL).
	FolderURL string
	// DownloadURL is the download address (DefaultDownloadURL).
	DownloadURL string
	// HTTP sends the requests. It has no timeout of its own, since a photo
	// can take a while to download; each request's context bounds it.
	HTTP *http.Client
}

// New is a client for Google Drive's own addresses.
func New() *Client {
	return &Client{FolderURL: DefaultFolderURL, DownloadURL: DefaultDownloadURL, HTTP: &http.Client{}}
}

// Error is a failure the user should see, with the HTTP status to answer.
type Error struct {
	// Message says what went wrong and what to do, in a sentence.
	Message string
	// Status is the HTTP status to answer with.
	Status int
}

func (e *Error) Error() string { return e.Message }

// sharedMessage is the answer when Drive asks to sign in instead of sharing.
const sharedMessage = "Google Drive didn't share it. In Drive, choose Share and set General access to \"Anyone with the link\", then try again."

// Link is a Google Drive link read for the file or folder it points at.
type Link struct {
	// ID is the file's or folder's Drive ID.
	ID string
	// Folder says the link is to a folder rather than one file.
	Folder bool
}

// idPattern is what a Drive ID looks like: letters, digits, - and _.
var idPattern = regexp.MustCompile(`^[A-Za-z0-9_-]{10,}$`)

// ParseLink reads a Drive share link, such as
// https://drive.google.com/drive/folders/<id>?usp=sharing or
// https://drive.google.com/file/d/<id>/view, for what it points at.
func ParseLink(raw string) (Link, error) {
	bad := &Error{Message: "That isn't a Google Drive link. Copy the link from Drive's Share dialog and paste it here.", Status: http.StatusBadRequest}
	u, err := url.Parse(strings.TrimSpace(raw))
	if err != nil || !driveHost(u.Hostname()) {
		return Link{}, bad
	}
	parts := strings.Split(strings.Trim(u.Path, "/"), "/")
	for i, part := range parts {
		if i+1 >= len(parts) || !idPattern.MatchString(parts[i+1]) {
			continue
		}
		switch part {
		case "folders":
			return Link{ID: parts[i+1], Folder: true}, nil
		case "d":
			return Link{ID: parts[i+1]}, nil
		}
	}
	if id := u.Query().Get("id"); idPattern.MatchString(id) {
		return Link{ID: id}, nil
	}
	return Link{}, bad
}

// driveHost reports whether host serves Drive links.
func driveHost(host string) bool {
	switch host {
	case "drive.google.com", "docs.google.com", "drive.usercontent.google.com":
		return true
	}
	return false
}

// File is one photo found at a Drive link.
type File struct {
	// ID is the file's Drive ID, to download it with.
	ID string `json:"id"`
	// Name is its file name in Drive, such as DSCF4800.jpg.
	Name string `json:"name"`
}

// Listing is what a Drive link holds.
type Listing struct {
	// Files are its JPEGs, in Drive's order.
	Files []File `json:"files"`
	// Skipped are the names of everything else, such as other kinds of file
	// and folders inside the folder, which aren't read.
	Skipped []string `json:"skipped"`
}

// Files lists the JPEGs at link: every JPEG directly in a shared folder, or
// the one shared file.
func (c *Client) Files(ctx context.Context, link string) (Listing, error) {
	l, err := ParseLink(link)
	if err != nil {
		return Listing{}, err
	}
	var found []entry
	if l.Folder {
		found, err = c.folder(ctx, l.ID)
	} else {
		found, err = c.file(ctx, l.ID)
	}
	if err != nil {
		return Listing{}, err
	}
	return sortEntries(found), nil
}

// entry is one item in a folder.
type entry struct {
	File
	folder bool
}

// sortEntries splits entries into the JPEGs and the names of the rest.
func sortEntries(entries []entry) Listing {
	out := Listing{Files: []File{}, Skipped: []string{}}
	for _, e := range entries {
		if !e.folder && IsJPEGName(e.Name) {
			out.Files = append(out.Files, e.File)
			continue
		}
		name := e.Name
		if e.folder {
			name += " (folder)"
		}
		out.Skipped = append(out.Skipped, name)
	}
	return out
}

// IsJPEGName reports whether name ends in .jpg or .jpeg, in any case.
func IsJPEGName(name string) bool {
	ext := strings.ToLower(path.Ext(name))
	return ext == ".jpg" || ext == ".jpeg"
}

// file reads one shared file's name by starting its download.
func (c *Client) file(ctx context.Context, id string) ([]entry, error) {
	d, err := c.Open(ctx, id)
	if err != nil {
		return nil, err
	}
	_ = d.Body.Close()
	return []entry{{File: File{ID: id, Name: d.Name}}}, nil
}

var (
	// entryStart is where each item of the embedded folder view starts.
	entryStart = `class="flip-entry"`
	// entryID is an item's ID, such as id="entry-1AbC…".
	entryID = regexp.MustCompile(`id="entry-([A-Za-z0-9_-]+)"`)
	// entryTitle is an item's name.
	entryTitle = regexp.MustCompile(`class="flip-entry-title">([^<]*)<`)
)

// folder reads the items directly in a shared folder from its embedded view.
func (c *Client) folder(ctx context.Context, id string) ([]entry, error) {
	body, err := c.get(ctx, c.FolderURL+"?"+url.Values{"id": {id}}.Encode())
	if err != nil {
		return nil, err
	}
	defer body.Close() //nolint:errcheck // read-only
	page, err := io.ReadAll(io.LimitReader(body, 8<<20))
	if err != nil {
		return nil, reachError(err)
	}
	return parseFolder(string(page))
}

// parseFolder reads the items in an embedded folder view's page.
func parseFolder(page string) ([]entry, error) {
	if !strings.Contains(page, "flip-entries") {
		return nil, &Error{Message: sharedMessage, Status: http.StatusForbidden}
	}
	chunks := strings.Split(page, entryStart)[1:]
	out := make([]entry, 0, len(chunks))
	for _, chunk := range chunks {
		id := entryID.FindStringSubmatch(chunk)
		title := entryTitle.FindStringSubmatch(chunk)
		if id == nil || title == nil {
			continue
		}
		out = append(out, entry{
			File:   File{ID: id[1], Name: strings.TrimSpace(html.UnescapeString(title[1]))},
			folder: strings.Contains(chunk, "/drive/folders/"),
		})
	}
	return out, nil
}

// Download is a shared file's bytes as Drive sends them.
type Download struct {
	// Name is its file name in Drive.
	Name string
	// Body is its bytes; close it when done.
	Body io.ReadCloser
}

// Open starts downloading the shared file id.
func (c *Client) Open(ctx context.Context, id string) (Download, error) {
	if !idPattern.MatchString(id) {
		return Download{}, &Error{Message: "That isn't a Google Drive file. Paste the Drive link again.", Status: http.StatusNotFound}
	}
	q := url.Values{"id": {id}, "export": {"download"}, "confirm": {"t"}}
	body, header, err := c.getWithHeader(ctx, c.DownloadURL+"?"+q.Encode())
	if err != nil {
		return Download{}, err
	}
	// Drive answers a file that isn't shared, or one it won't serve, with a
	// page asking to sign in rather than the file.
	if strings.HasPrefix(header.Get("Content-Type"), "text/html") {
		_ = body.Close()
		return Download{}, &Error{Message: sharedMessage, Status: http.StatusForbidden}
	}
	return Download{Name: fileName(header.Get("Content-Disposition"), id), Body: body}, nil
}

// fileName is the file name in a Content-Disposition header, or id with .jpg
// when there's none.
func fileName(disposition, id string) string {
	if _, params, err := mime.ParseMediaType(disposition); err == nil {
		if name := path.Base(strings.ReplaceAll(params["filename"], `\`, "/")); name != "" && name != "." && name != "/" {
			return name
		}
	}
	return id + ".jpg"
}

// get fetches address, failing on any answer but 200.
func (c *Client) get(ctx context.Context, address string) (io.ReadCloser, error) {
	body, _, err := c.getWithHeader(ctx, address)
	return body, err
}

// getWithHeader fetches address with its answer's headers, failing on any
// answer but 200.
func (c *Client) getWithHeader(ctx context.Context, address string) (io.ReadCloser, http.Header, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, address, nil)
	if err != nil {
		return nil, nil, fmt.Errorf("building drive request: %w", err)
	}
	res, err := c.HTTP.Do(req)
	if err != nil {
		return nil, nil, reachError(err)
	}
	if res.StatusCode == http.StatusOK {
		return res.Body, res.Header, nil
	}
	_ = res.Body.Close()
	switch res.StatusCode {
	case http.StatusNotFound:
		return nil, nil, &Error{Message: "Google Drive has nothing at that link. Check it's the whole link from Drive's Share dialog.", Status: http.StatusNotFound}
	case http.StatusUnauthorized, http.StatusForbidden:
		return nil, nil, &Error{Message: sharedMessage, Status: http.StatusForbidden}
	case http.StatusTooManyRequests:
		return nil, nil, &Error{Message: "Google Drive is limiting downloads of this file for now. Try again later.", Status: http.StatusTooManyRequests}
	}
	return nil, nil, &Error{Message: fmt.Sprintf("Google Drive responded %d. Try again in a minute.", res.StatusCode), Status: http.StatusBadGateway}
}

// reachError is the answer when Drive couldn't be reached or stopped
// answering.
func reachError(err error) error {
	if errors.Is(err, context.DeadlineExceeded) {
		return &Error{Message: "Google Drive took too long to answer. Try again.", Status: http.StatusGatewayTimeout}
	}
	return &Error{Message: "Couldn't reach Google Drive. Check the internet connection and try again.", Status: http.StatusBadGateway}
}
