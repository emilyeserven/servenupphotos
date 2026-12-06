package plugin

import "time"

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

// GroupToolsPlugin is GroupPlugin with routes, the tools that read every photo file and save the
// kind's groups (such as Bulk tagging and Genre Suggestions), with timeout as the BFF's wait for
// every one of them. routes is given the host's Data and PhotoGroups.
func GroupToolsPlugin(name, description string, kind DataKind, timeout time.Duration, routes func(r *Router, data Data, groups PhotoGroups)) Plugin {
	p := GroupPlugin(name, description, kind)
	p.Routes = func(r *Router, s Services) { routes(r, s.Data, s.PhotoGroups) }
	p.Timeouts = map[string]time.Duration{"/" + kind.Folder + "/": timeout}
	return p
}

// ReadEach is read of each of files, such as each photo file as a plugin's tools read it.
func ReadEach[T any](files []PhotoFile, read func(PhotoFile) T) []T {
	out := make([]T, 0, len(files))
	for _, f := range files {
		out = append(out, read(f))
	}
	return out
}
