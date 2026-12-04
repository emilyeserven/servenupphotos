package storage

import (
	"bytes"
	"context"
	"image/color"
	"image/jpeg"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/instagram"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/versions"
)

// instagramQuality is the JPEG quality of the image cut for Instagram, which
// recompresses it anyway.
const instagramQuality = 92

// InstagramImage cuts crop out of the photo's original JPEG at key (with its
// faces pixelated, as on every resized version), scales it to at most
// instagram.MaxWidth wide, and puts it in the bucket as a JPEG at
// instagram/<hash>-<name>.jpg, for Instagram to download when it posts.
// Failures are *UploadError.
func InstagramImage(ctx context.Context, cfg settings.R2, key, name string, crop instagram.Crop) (instagram.Image, error) {
	return instagramImage(ctx, cfg, r2Endpoint(cfg), key, name, crop)
}

func instagramImage(ctx context.Context, cfg settings.R2, endpoint, key, name string, crop instagram.Crop) (instagram.Image, error) {
	base, err := gearBase(cfg)
	if err != nil {
		return instagram.Image{}, err
	}
	data, w, h, err := encodeInstagramImage(ctx, cfg, endpoint, key, crop)
	if err != nil {
		return instagram.Image{}, err
	}
	out := gearKey("instagram/", name, data, ".jpg")
	if err := putObject(ctx, newR2Client(cfg, endpoint), cfg, out, bytes.NewReader(data), int64(len(data)), "image/jpeg", nil); err != nil {
		return instagram.Image{}, err
	}
	return instagram.Image{URL: base + "/" + out, Key: out, Width: w, Height: h}, nil
}

// encodeInstagramImage reads the original at key and returns crop of it as a
// JPEG, with its size.
func encodeInstagramImage(ctx context.Context, cfg settings.R2, endpoint, key string, crop instagram.Crop) ([]byte, int, int, error) {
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
	part, w, h := crop.Area(b.Dx(), b.Dy())
	cut, ok := versions.CutOut(img, part, w, h, color.White)
	if !ok {
		return nil, 0, 0, &UploadError{Message: "The crop doesn't show any of the photo."}
	}
	var buf bytes.Buffer
	if err := jpeg.Encode(&buf, cut, &jpeg.Options{Quality: instagramQuality}); err != nil {
		return nil, 0, 0, &UploadError{Message: "Couldn't make the photo's JPEG for Instagram."}
	}
	return buf.Bytes(), w, h, nil
}
