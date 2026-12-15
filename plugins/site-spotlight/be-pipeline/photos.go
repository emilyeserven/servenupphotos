package sitespotlight

import "github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"

// PhotoKey is the key the pages read and save a photo's spotlight focus
// points under, which the host keeps in PhotosKind's files instead of the
// photo file.
const PhotoKey = "spotlight"

// PhotosKind is each photo's focus points for the portfolio's spotlight zones,
// one file per photo named by its ID, site-spotlight/<photo id>.json, which
// Commit combines into SITESPOTLIGHT.json: the photo's "spotlight" is its
// focus point and placement for each zone under "zones", by zone ID, and the
// older single "focus" and "placement" a zone without its own uses. A photo
// with none has no file, and deleting a photo removes its file.
var PhotosKind = plugin.PhotoValueKind("sitespotlight", "photo's spotlight focus", ID, "SITESPOTLIGHT.json", PhotoKey)
