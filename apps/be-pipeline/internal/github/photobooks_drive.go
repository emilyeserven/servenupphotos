package github

import (
	"net/http"
	"net/url"
	"strings"
)

// maxDriveLinkLength is the longest Google Drive link a book can keep.
const maxDriveLinkLength = 2000

// driveHosts are the addresses a Google Drive link can be on.
var driveHosts = map[string]bool{
	"drive.google.com":             true,
	"docs.google.com":              true,
	"drive.usercontent.google.com": true,
}

// validDriveLink returns a book's Google Drive download link trimmed, "" for
// none; or why it can't be saved.
func validDriveLink(link string) (string, *PublishError) {
	link = strings.TrimSpace(link)
	if link == "" {
		return "", nil
	}
	if len(link) > maxDriveLinkLength {
		return "", publishErr(http.StatusBadRequest, "Keep the Google Drive link to %d characters.", maxDriveLinkLength)
	}
	u, err := url.Parse(link)
	if err != nil || u.Scheme != "https" || !driveHosts[u.Hostname()] {
		return "", publishErr(http.StatusBadRequest, "Paste a Google Drive link, such as https://drive.google.com/file/d/…, copied from Drive's Share dialog.")
	}
	return link, nil
}
