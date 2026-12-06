package plugin

import "github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/versions"

// Face is one area pixelated on a photo's versions, in pixels of the photo
// turned upright: a box or circle, its density in blocks, and whether it's a
// keep area. It's the shape the photo JSON's "faces" field and the R2
// metadata of every version keep.
type Face = versions.Face

// Faces are the areas pixelated on one photo.
type Faces = versions.Faces

// DefaultFaceBlocks is the density a found face starts with: how many blocks
// fit across its longer side.
const DefaultFaceBlocks = versions.DefaultBlocks

// MaxFaces is the most areas one photo may have, so they fit in an R2
// object's metadata.
const MaxFaces = versions.MaxFaces
