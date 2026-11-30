package github

import "testing"

func TestValidDriveLink(t *testing.T) {
	tests := []struct {
		link, want string
		ok         bool
	}{
		{"", "", true},
		{"  ", "", true},
		{" https://drive.google.com/file/d/1AbC/view?usp=sharing ", "https://drive.google.com/file/d/1AbC/view?usp=sharing", true},
		{"https://drive.google.com/drive/folders/1AbC", "https://drive.google.com/drive/folders/1AbC", true},
		{"https://docs.google.com/uc?id=1AbC", "https://docs.google.com/uc?id=1AbC", true},
		{"http://drive.google.com/file/d/1AbC", "", false},
		{"https://example.com/drive.google.com", "", false},
		{"javascript:alert(1)", "", false},
		{"https://drive.google.com/" + string(make([]byte, maxDriveLinkLength)), "", false},
	}
	for _, tt := range tests {
		got, perr := validDriveLink(tt.link)
		if (perr == nil) != tt.ok || got != tt.want {
			t.Errorf("validDriveLink(%q) = %q, %v; want %q, ok %v", tt.link, got, perr, tt.want, tt.ok)
		}
	}
}

func TestPhotoBookKeepsDriveLink(t *testing.T) {
	b, perr := validPhotoBook(PhotoBook{ID: "korea-2026", Name: "Korea 2026", DriveLink: "https://drive.google.com/drive/folders/1AbC"})
	if perr != nil {
		t.Fatal(perr)
	}
	if b.DriveLink != "https://drive.google.com/drive/folders/1AbC" {
		t.Errorf("DriveLink = %q; want it kept", b.DriveLink)
	}
}
