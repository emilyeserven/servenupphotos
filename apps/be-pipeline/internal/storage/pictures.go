package storage

import (
	"bytes"
	"context"
	"io"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/versions"
)

// PictureSize is one WEBP version UploadPicture makes of a picture: its
// longest edge and quality, and what goes after the picture's name in its
// key, such as "-small".
type PictureSize struct {
	Suffix  string
	MaxEdge int
	Quality int
}

// Picture is where an uploaded picture's WEBP versions went in R2, and the
// first one's size in pixels.
type Picture struct {
	// Links is each version's public link, in the order of the sizes asked
	// for.
	Links  []string
	Width  int
	Height int
}

// UploadPicture turns the picture in body upright, makes a WEBP version for
// each of sizes, each from the one before it, and puts them in the bucket as
// <folder>/<hash>-<name><suffix>.webp. It's how a plugin puts a picture
// that isn't a photo in R2, such as the bio's self-portraits. The picture as
// uploaded isn't kept, so nothing from its EXIF (such as where it was taken)
// ends up in the bucket. Failures are *UploadError.
func UploadPicture(ctx context.Context, cfg settings.R2, folder, name string, body io.Reader, sizes []PictureSize) (Picture, error) {
	return uploadPicture(ctx, cfg, r2Endpoint(cfg), folder, name, body, sizes)
}

func uploadPicture(ctx context.Context, cfg settings.R2, endpoint, folder, name string, body io.Reader, sizes []PictureSize) (Picture, error) {
	base, err := pictureBase(cfg)
	if err != nil {
		return Picture{}, err
	}
	data, err := io.ReadAll(body)
	if err != nil {
		return Picture{}, &UploadError{Message: "Couldn't read the upload."}
	}
	img, err := versions.Decode(bytes.NewReader(data))
	if err != nil || PictureType(data) == "" {
		return Picture{}, &UploadError{Message: "Couldn't read this picture. Use a JPEG, PNG, WEBP, AVIF, GIF, BMP or TIFF.", NotAPhoto: true}
	}
	client := newR2Client(cfg, endpoint)
	var out Picture
	resized := img
	for i, size := range sizes {
		resized = versions.Resize(resized, versions.Version{MaxEdge: size.MaxEdge, Quality: size.Quality})
		if i == 0 {
			out.Width, out.Height = resized.Bounds().Dx(), resized.Bounds().Dy()
		}
		encoded, err := versions.EncodeWEBP(resized, size.Quality)
		if err != nil {
			return Picture{}, &UploadError{Message: "Couldn't make the picture's WEBP versions."}
		}
		key := pictureKey(folder+"/", keyStem(name)+size.Suffix, data, ".webp")
		if err := putObject(ctx, client, cfg, key, bytes.NewReader(encoded), int64(len(encoded)), "image/webp", nil); err != nil {
			return Picture{}, err
		}
		out.Links = append(out.Links, base+"/"+key)
	}
	return out, nil
}
