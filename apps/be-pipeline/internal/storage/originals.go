package storage

import (
	"bytes"
	"context"
	"crypto/sha256"
	"encoding/hex"
	"image/color"
	"io"
	"math"
	"net/http"
	"path"
	"strings"

	// Registers GIF with image.Decode: an uploaded original can be any format.
	_ "image/gif"

	// Register AVIF, BMP and TIFF with image.Decode, since a gear picture
	// saved from a store page can be any of them.
	_ "github.com/gen2brain/avif"
	_ "golang.org/x/image/bmp"
	_ "golang.org/x/image/tiff"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/versions"
)

// CropSize is the size and WEBP quality CropOriginal saves a crop at, such
// as a gear picture's 267 × 200 at quality 90.
type CropSize struct {
	Width, Height int
	// Quality is the WEBP quality, 1 to 100.
	Quality int
}

// originalExts are the extensions an uploaded original keeps, by its
// kind of picture.
var originalExts = map[string]string{
	"image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/avif": ".avif",
	"image/gif": ".gif", "image/bmp": ".bmp", "image/tiff": ".tif",
}

// tiffHeads are how a TIFF starts, little- or big-endian.
var tiffHeads = []string{"II*\x00", "MM\x00*"}

// PictureType is the kind of picture data starts with, such as
// "image/png", or "" when it isn't a JPEG, PNG, WEBP, AVIF, GIF, BMP or TIFF.
// It needs the first 512 bytes at most.
func PictureType(data []byte) string {
	if len(data) >= 12 && string(data[4:8]) == "ftyp" && (string(data[8:12]) == "avif" || string(data[8:12]) == "avis") {
		return "image/avif"
	}
	for _, head := range tiffHeads {
		if bytes.HasPrefix(data, []byte(head)) {
			return "image/tiff"
		}
	}
	if kind := http.DetectContentType(data); originalExts[kind] != "" {
		return kind
	}
	return ""
}

// Original is where an uploaded picture, such as a gear picture, went in R2,
// unchanged, its size upright, in pixels, and where its subject is in it.
type Original struct {
	Uploaded
	Width  int `json:"width"`
	Height int `json:"height"`
	// Subject is the box around what isn't plain background, as fractions of
	// the picture's width and height: the product on a store page's white.
	Subject Box `json:"subject"`
}

// Box is a box in a picture, as fractions of its width and height.
type Box struct {
	X      float64 `json:"x"`
	Y      float64 `json:"y"`
	Width  float64 `json:"width"`
	Height float64 `json:"height"`
}

// Crop is the part of an uploaded original its crop shows, as fractions of
// the original's width and height. It may reach past the original's edges,
// which the crop fills with Fill.
type Crop struct {
	X      float64 `json:"x"`
	Y      float64 `json:"y"`
	Width  float64 `json:"width"`
	Height float64 `json:"height"`
	// Fill is what fills the crop around and behind the picture: "white", or
	// "" to leave it transparent.
	Fill string `json:"fill,omitempty"`
}

// cropFills are the colors a crop's Fill can name.
var cropFills = map[string]color.Color{"": color.Transparent, "white": color.White}

// UploadOriginal puts the JPEG, PNG, WEBP, AVIF, GIF, BMP or TIFF picture in
// body in the bucket as it is, at <folder>/originals/<hash>-<name>.<ext>, such
// as a gear picture for a crop to be cut from, returning its key, public URL,
// size and subject. Failures are *UploadError.
func UploadOriginal(ctx context.Context, cfg settings.R2, folder, name string, body io.Reader) (Original, error) {
	return uploadOriginal(ctx, cfg, r2Endpoint(cfg), folder, name, body)
}

func uploadOriginal(ctx context.Context, cfg settings.R2, endpoint, folder, name string, body io.Reader) (Original, error) {
	base, err := pictureBase(cfg)
	if err != nil {
		return Original{}, err
	}
	data, err := io.ReadAll(body)
	if err != nil {
		return Original{}, &UploadError{Message: "Couldn't read the upload."}
	}
	img, err := versions.Decode(bytes.NewReader(data))
	kind := PictureType(data)
	if err != nil || kind == "" {
		return Original{}, &UploadError{Message: "Couldn't read this picture. Use a JPEG, PNG, WEBP, AVIF, GIF, BMP or TIFF.", NotAPhoto: true}
	}
	key := pictureKey(folder+"/originals/", name, data, originalExts[kind])
	if err := putObject(ctx, newR2Client(cfg, endpoint), cfg, key, bytes.NewReader(data), int64(len(data)), kind, nil); err != nil {
		return Original{}, err
	}
	size := img.Bounds().Size()
	subject := versions.Subject(img)
	return Original{
		Uploaded: Uploaded{Key: key, URL: base + "/" + key}, Width: size.X, Height: size.Y,
		Subject: Box{X: subject.X, Y: subject.Y, Width: subject.Width, Height: subject.Height},
	}, nil
}

// CropOriginal cuts crop out of the picture at original, the public URL of a
// full-size original UploadOriginal put under some folder's originals/ in the
// bucket (never an earlier sized version, so sizing again never loses
// detail), scales it to size and puts it in the bucket as
// <folder>/<hash>-<name>.webp, returning its key and public URL. Failures are
// *UploadError.
func CropOriginal(ctx context.Context, cfg settings.R2, original, folder string, crop Crop, size CropSize) (Uploaded, error) {
	return cropOriginal(ctx, cfg, r2Endpoint(cfg), original, folder, crop, size)
}

func cropOriginal(ctx context.Context, cfg settings.R2, endpoint, original, folder string, crop Crop, size CropSize) (Uploaded, error) {
	base, err := pictureBase(cfg)
	if err != nil {
		return Uploaded{}, err
	}
	key, ok := strings.CutPrefix(original, base+"/")
	if !ok || !strings.Contains(key, "/originals/") || !validCrop(crop) || !validCropSize(size) {
		return Uploaded{}, &UploadError{Message: "Pick a picture's full-size original in the bucket and a part of it to size."}
	}
	data, err := encodeCrop(ctx, cfg, endpoint, key, crop, size)
	if err != nil {
		return Uploaded{}, err
	}
	name := strings.TrimPrefix(path.Base(key), strings.SplitN(path.Base(key), "-", 2)[0]+"-")
	out := pictureKey(folder+"/", name, data, ".webp")
	if err := putObject(ctx, newR2Client(cfg, endpoint), cfg, out, bytes.NewReader(data), int64(len(data)), "image/webp", nil); err != nil {
		return Uploaded{}, err
	}
	return Uploaded{Key: out, URL: base + "/" + out}, nil
}

// validCropSize reports whether size has a width, a height and a quality
// from 1 to 100.
func validCropSize(size CropSize) bool {
	return size.Width > 0 && size.Height > 0 && size.Quality >= 1 && size.Quality <= 100
}

// encodeCrop reads the picture at key and returns crop of it as a WEBP of
// size.
func encodeCrop(ctx context.Context, cfg settings.R2, endpoint, key string, crop Crop, size CropSize) ([]byte, error) {
	body, err := getObject(ctx, cfg, endpoint, key)
	if err != nil {
		return nil, &UploadError{Message: err.Error()}
	}
	defer func() { _ = body.Close() }()
	img, err := versions.Decode(body)
	if err != nil {
		return nil, &UploadError{Message: "Couldn't read the original picture.", NotAPhoto: true}
	}
	cropped, ok := versions.CutOut(img, versions.Part{X: crop.X, Y: crop.Y, Width: crop.Width, Height: crop.Height}, size.Width, size.Height, cropFills[crop.Fill])
	if !ok {
		return nil, &UploadError{Message: "The crop doesn't show any of the picture."}
	}
	return versions.EncodeWEBP(cropped, size.Quality)
}

// validCrop reports whether crop has a size, stays near the picture and has
// a fill it knows.
func validCrop(c Crop) bool {
	for _, v := range []float64{c.X, c.Y, c.Width, c.Height} {
		if math.IsNaN(v) || math.Abs(v) > 100 {
			return false
		}
	}
	_, fill := cropFills[c.Fill]
	return fill && c.Width > 0 && c.Height > 0
}

// pictureBase checks that R2 is set up and returns its public URL.
func pictureBase(cfg settings.R2) (string, error) {
	if msg := validateR2(cfg); msg != "" {
		return "", &UploadError{Message: msg, NotConfigured: true}
	}
	base, msg := publicBase(cfg.PublicURL)
	if msg != "" {
		return "", &UploadError{Message: msg, NotConfigured: true}
	}
	return base, nil
}

// pictureKey is the object key of an uploaded picture or its crop:
// <folder><hash>-<name><ext>, the hash of its bytes, so a new picture never
// takes an old one's link.
func pictureKey(folder, name string, data []byte, ext string) string {
	sum := sha256.Sum256(data)
	hash := hex.EncodeToString(sum[:])[:12]
	if stem := keyStem(name); stem != "" {
		return folder + hash + "-" + stem + ext
	}
	return folder + hash + ext
}
