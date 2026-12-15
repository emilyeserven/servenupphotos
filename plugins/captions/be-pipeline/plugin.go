// Package captions registers the Caption Templates plugin: the page that keeps captions for social
// media posts and the Photo Book, with placeholders for a photo's fields
// (plugins/captions/docs/README.md). Each template is one photo data file, captions/<id>.json,
// combined by Commit into CAPTIONS.json. The pipeline fills templates in in the browser, so the
// backend only checks and saves the files. While the plugin is off, the files stay as they are.
package captions

import "github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"

// ID is the plugin's folder name under plugins/, the start of its page's path (/captions), and
// the folder of the caption template files.
const ID = "captions"

func init() {
	plugin.Register(plugin.Plugin{
		ID:          ID,
		Name:        "Caption Templates",
		Description: "Writes captions for social media posts and the Photo Book from templates with placeholders for a photo's fields.",
		Icon:        "message-square-text",
		// It was part of the pipeline before plugins, so it stays on until
		// it's switched off.
		OnByDefault: true,
		DataKinds:   []plugin.DataKind{Kind},
		Routes:      routes,
	})
}
