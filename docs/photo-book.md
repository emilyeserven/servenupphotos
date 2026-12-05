# Photo Book

`/books`, **Photo Books** under **Publish** in the sidebar, is for roughing out a photo book before laying it out for real in the book maker's own software: which photos go on which page, in what layout, and what their captions say. The pages are drawn like the printed books (black, in Helvetica: a bold uppercase page title, each caption's first line bold and the lines under it small) in the shape the book's page size gives them, but only as a sketch, for reference while placing the photos and captions by hand. Text sizes are in `cqw`, shares of the page's width, so they scale with it. Arabic is drawn in Noto Sans Arabic (`src/book-fonts.css`), the copy installed in the backend's Docker image or else one bundled with the pipeline, so it's the same size beside the Helvetica on every computer instead of whatever Arabic font the computer picks, which on a Mac prints larger. Each caption line reads in the direction of its first letter, so a place name in Arabic or Hebrew reads right to left, with its parts and their commas in order, while the English lines around it stay left to right.

## The Photo Books plugin

Photo books are the **Photo Books** plugin (`plugins/books`, ID `books`), switched in Settings → Plugins and on unless switched off. Its client part (`plugins/books/client-pipeline`) has the pages: the list at `/books`, each book at `/books/<id>/<tab>` and Import Book at `/books/import`. The old `/photo-books/…` and `/photo-book` links open the same pages there. Its link in the sidebar's Publish section comes in through the `sidebar.publish` slot, and the Gallery's [Book filter](gallery.md#book-in-the-groups-picker) gets the books from its manifest (`inBooks`), so both are gone while the plugin is off, and its pages answer Page not found.

Its Go part (`plugins/books/be-pipeline`) saves the books (`PUT` and `DELETE /api/books/<id>`) and the standard layouts (`PUT /api/books/layouts/standard`), and makes their PDFs and spread images (`/api/books/<id>/pdf`, `/spread-image`, `/spread-images`). The books are its own data kinds, `books/<id>.json` combined into `books/BOOKS.json` and `books-layouts/standard.json` combined into `books-layouts/BOOKSLAYOUTS.json`, which stay as they are while the plugin is off. Deleting a photo still empties its places in every book. Its portfolio part (`plugins/books/portfolio`) is the portfolio's [Books page](portfolio-books.md), and its shared part (`plugins/books/shared`, `@servenup/books-shared`) draws the pages, covers and captions for both, along with the book's logic.

> **Frontend analogy:** the Go part is like a feature module whose API routes are always compiled in but answer only while its feature flag is on, the same flag that hides its pages.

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
