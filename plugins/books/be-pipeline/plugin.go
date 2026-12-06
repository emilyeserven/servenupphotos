// Package books registers the Photo Books plugin: the Photo Book page, where photo books are laid
// out page by page with their covers, layouts and Places Index and saved as a PDF (or PDF for
// Blurb) or as images, and the portfolio's Books page, which shows the books chosen for it
// (plugins/books/docs/README.md, plugins/books/docs/portfolio-books.md). Each book is one photo data file,
// books/<id>.json, which Commit combines into BOOKS.json, and the standard layouts every book can
// use are books-layouts/standard.json, combined into BOOKSLAYOUTS.json. The files stay as they are
// while the plugin is off.
package books

import (
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// ID is the plugin's folder name under plugins/, the start of its pages' paths and its routes
// (/books), and the folder of its photo data files.
const ID = "books"

func init() {
	plugin.Register(plugin.Plugin{
		ID:          ID,
		Name:        "Photo Books",
		Description: "Lays out photo books page by page, with their covers, layouts and Places Index, saves them as a PDF for printing or Blurb, and shows the chosen ones on the portfolio's Books page.",
		Icon:        "book-open",
		// It was part of the pipeline before plugins, so it stays on until
		// it's switched off.
		OnByDefault: true,
		DataKinds:   []plugin.DataKind{BooksKind, LayoutsKind},
		// Making a PDF loads every page's photos at print size.
		Timeouts: map[string]time.Duration{"/" + ID + "/": bookPdfTimeout},
		Routes: func(r *plugin.Router, s plugin.Services) {
			(&server{data: s.Data}).addRoutes(r)
		},
	})
}
