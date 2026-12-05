# Photo Book

`/photo-books`, **Photo Books** under **Publish** in the sidebar, is for roughing out a photo book before laying it out for real in the book maker's own software: which photos go on which page, in what layout, and what their captions say. The pages are drawn like the printed books (black, in Helvetica: a bold uppercase page title, each caption's first line bold and the lines under it small) in the shape the book's page size gives them, but only as a sketch, for reference while placing the photos and captions by hand. Text sizes are in `cqw`, shares of the page's width, so they scale with it. Arabic is drawn in Noto Sans Arabic (`src/book-fonts.css`), the copy installed in the backend's Docker image or else one bundled with the pipeline, so it's the same size beside the Helvetica on every computer instead of whatever Arabic font the computer picks, which on a Mac prints larger. Each caption line reads in the direction of its first letter, so a place name in Arabic or Hebrew reads right to left, with its parts and their commas in order, while the English lines around it stay left to right.

## The Photo Books plugin

Photo books are becoming the **Photo Books** plugin (`plugins/books`, ID `books`), switched in Settings → Plugins and on unless switched off. So far its Go part (`plugins/books/be-pipeline`) saves the books (`PUT` and `DELETE /api/books/<id>`) and the standard layouts (`PUT /api/books/layouts/standard`), and makes their PDFs and spread images (`/api/books/<id>/pdf`, `/spread-image`, `/spread-images`). The books are its own data kinds, `books/<id>.json` combined into `books/BOOKS.json` and `books-layouts/standard.json` combined into `books-layouts/BOOKSLAYOUTS.json`, which stay as they are while the plugin is off; deleting a photo still empties its places in every book. The Photo Book page and the portfolio's Books page move into the plugin next, and until then the page's saves answer 404 while the plugin is off.

> **Frontend analogy:** the Go part is like moving a feature's API calls into a lazily loaded module: the routes are always compiled in, but answer only while the feature flag is on.

## Parts

Each part of the Photo Book page has its own file in [`photo-book/`](photo-book):

- [Books and the Info tab](photo-book/books.md)
- [Layouts](photo-book/layouts.md)
- [Photo Pages, alternates, text pages and spreads](photo-book/photo-pages.md)
- [The Book and List tabs, print resolution, Preview Mode and Save as PDF](photo-book/the-book.md)
- [The Cover tab and PDF for Blurb](photo-book/cover.md)
- [The photo drawer](photo-book/photo-drawer.md)
- [Captions, overflowing captions and hiding places](photo-book/captions.md)
- [The file](photo-book/the-file.md)
