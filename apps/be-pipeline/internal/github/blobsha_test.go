package github

import (
	"os"
	"testing"
)

func TestBlobSHA(t *testing.T) {
	content, err := os.ReadFile("../../plugin/jsonfmt/testdata/arrays.want.json")
	if err != nil {
		t.Fatal(err)
	}
	// git hash-object ../../plugin/jsonfmt/testdata/arrays.want.json
	const want = "31d9d10263ce2a1e452ffc769e5fa8ec1fc84fb3"
	if got := blobSHA(content); got != want {
		t.Errorf("blobSHA() = %s, want %s", got, want)
	}
}
