package plugin

// GroupKind is the data kind of a plugin whose files are groups that list their photos, such as
// the Tags plugin's tags and the Genres plugin's genres: its key and folder are the plugin's ID,
// name is what one file is called on the pages ("tag"), and allFile is the combined list
// ("ALLTAGS.json"). The host keeps each photo's groups in the files' "photos" (ListsPhotos), and
// the pages still read and save a photo's groups under its key.
func GroupKind(id, name, allFile string) DataKind {
	return DataKind{Key: id, Name: name, Folder: id, AllFile: allFile, ListsPhotos: true}
}

// GroupPlugin is a plugin that was part of the pipeline before plugins, so it's on until it's
// switched off, whose one data kind is kind, such as the Tags and Genres plugins.
func GroupPlugin(name, description string, kind DataKind) Plugin {
	return Plugin{ID: kind.Folder, Name: name, Description: description, OnByDefault: true, DataKinds: []DataKind{kind}}
}
