package plugin

import "encoding/json"

// PhotoKeyKind is the data kind of a plugin that keeps one value of each
// photo, under key, in a file of its own named by the photo's ID, such as the
// Places plugin's places-photos/<photo id>.json with the photo's "places"
// (DataKind.PhotoKey). folder is the plugin's ID or starts with it, name is
// what one file is called in an error message, and allFile is the combined
// list. Deleting a photo removes its file.
func PhotoKeyKind(kindKey, name, folder, allFile, key string) DataKind {
	return DataKind{Key: kindKey, Name: name, Folder: folder, AllFile: allFile, PhotoKey: key, WithoutPhoto: photoKeyWithoutPhoto}
}

// PhotoValueKind is a PhotoKeyKind whose files hold one value of each photo
// under key rather than a list, such as the Custom Lenses plugin's
// lenses-photos/<photo id>.json with the photo's "customLens"
// (DataKind.PhotoValue). A photo with none has no file.
func PhotoValueKind(kindKey, name, folder, allFile, key string) DataKind {
	k := PhotoKeyKind(kindKey, name, folder, allFile, key)
	k.PhotoValue = true
	return k
}

// photoKeyWithoutPhoto is a PhotoKeyKind's WithoutPhoto: the file of the
// photo being deleted goes, and every other file stays.
func photoKeyWithoutPhoto(entry json.RawMessage, photo DeletedPhoto) (any, bool) {
	var file struct {
		ID *int `json:"id"`
	}
	if photo.ID == 0 || json.Unmarshal(entry, &file) != nil || file.ID == nil || *file.ID != photo.ID {
		return nil, false
	}
	return nil, true
}
