package storage

import (
	"bytes"
	"context"
	"image/color"
	"image/jpeg"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/versions"
)

// CutImage is a JPEG CutOriginal put in the bucket.
type CutImage struct {
	// URL is its public link.
	URL string
	// Key is its object key in the bucket.
	Key           string
	Width, Height int
}

// CutArea is the part of a w×h photo to keep, and the size in pixels to
// scale it to.
type CutArea func(w, h int) (part versions.Part, outW, outH int)

// CutOriginal cuts the area of the photo's original JPEG at key (with its
// faces pixelated, as on every resized version) and puts it in the bucket as
// a JPEG of the given quality at <folder>/<hash>-<name>.jpg, such as the
// image a plugin posts to Instagram. Failures are *UploadError.
func CutOriginal(ctx context.Context, cfg settings.R2, key, folder, name string, quality int, area CutArea) (CutImage, error) {
	return cutOriginal(ctx, cfg, r2Endpoint(cfg), key, folder, name, quality, area)
}

func cutOriginal(ctx context.Context, cfg settings.R2, endpoint, key, folder, name string, quality int, area CutArea) (CutImage, error) {
	base, err := pictureBase(cfg)
	if err != nil {
		return CutImage{}, err
	}
	data, w, h, err := encodeCut(ctx, cfg, endpoint, key, quality, area)
	if err != nil {
		return CutImage{}, err
	}
	out := pictureKey(folder+"/", name, data, ".jpg")
	if err := putObject(ctx, newR2Client(cfg, endpoint), cfg, out, bytes.NewReader(data), int64(len(data)), "image/jpeg", nil); err != nil {
		return CutImage{}, err
	}
	return CutImage{URL: base + "/" + out, Key: out, Width: w, Height: h}, nil
}

// encodeCut reads the original at key and returns area of it as a JPEG,
// with its size.
func encodeCut(ctx context.Context, cfg settings.R2, endpoint, key string, quality int, area CutArea) ([]byte, int, int, error) {
	faces, err := savedFaces(ctx, cfg, endpoint, key)
	if err != nil {
		return nil, 0, 0, &UploadError{Message: err.Error()}
	}
	body, err := getPhoto(ctx, cfg, endpoint, key)
	if err != nil {
		return nil, 0, 0, &UploadError{Message: err.Error()}
	}
	defer func() { _ = body.Close() }()
	img, err := versions.Decode(body)
	if err != nil {
		return nil, 0, 0, &UploadError{Message: "Couldn't read the photo's original JPEG.", NotAPhoto: true}
	}
	img = versions.Pixelate(img, faces)
	b := img.Bounds()
	part, w, h := area(b.Dx(), b.Dy())
	cut, ok := versions.CutOut(img, part, w, h, color.White)
	if !ok {
		return nil, 0, 0, &UploadError{Message: "The crop doesn't show any of the photo."}
	}
	var buf bytes.Buffer
	if err := jpeg.Encode(&buf, cut, &jpeg.Options{Quality: quality}); err != nil {
		return nil, 0, 0, &UploadError{Message: "Couldn't make the cut photo's JPEG."}
	}
	return buf.Bytes(), w, h, nil
}
