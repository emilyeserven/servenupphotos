# Portfolio Books

The portfolio's Books page (`/books`, `apps/portfolio/src/routes/books.index.tsx`) lists the [photo books](photo-book.md) set to **Show on portfolio** on their **Info** tab, each as its front cover, and opens one in the Book viewer (`/books/<id>`, `routes/books.$id.tsx`), which leafs through it as it's printed.

## Which books

A book reaches the portfolio only once **Show on portfolio** is on and committed: the build reads `PHOTOBOOKS.json` and keeps the books whose file has `"portfolio": true` ([The book file](photo-book/the-file.md)), with the photo files their pages place, read from each slot's path without their pipeline-only fields (`published-books-plugin.ts`, `src/lib/published-book-files.ts`). Every other book, and every photo not on a shown book's pages, stays out of the site. The **Books** entry in the site menu shows only when at least one book is on the portfolio.

> **Frontend analogy:** the plugin is a virtual module, like an `import.meta.glob` whose result is computed at build time: the app imports `virtual:published-books` as if it were a JSON file, but Vite writes it from the book list on each build, so nothing extra is committed.

## The Book viewer

The viewer shows, one view at a time, the front cover, then the pages two at a time as the book opens (page 1 on the right facing the inside front cover, in grey, and the last page facing the inside back cover), then the back cover. The front and back covers are each a page on their own, the front as **Save as PDF** prints it (`FrontCoverPage`) and the back its mirror, the spine band down its right edge and no words (`BackCoverPage` in `components/photo-book/book-cover.tsx`). **‹** and **›**, or the left and right arrow keys, turn the pages; under the book it says where it is ("Pages 8–9 · 6 of 42"), and the address keeps the view (`?view=6`), so a link opens the same pages. Each view is as large as fits the screen, on an off-white backdrop in light mode and an off-black one in dark mode, so the pages' black and the covers stand apart from the site's white or black.

The pages are drawn live from the book's data with the same code the pipeline's Photo Book page draws them with (`apps/portfolio/src/components/photo-book/`, imported in the pipeline as `@portfolio/`): the built-in and Layouts tab layouts, text pages, generated pages such as the Places Index, and the blank pages a spread needs. Captions are filled in from the book's caption template, or the Photo Book's default one, from the committed photo files, places and localizations, as **Save as PDF** fills them; one written by hand is kept as written (`src/lib/published-book-look.ts`). Photos come from R2 at the size their place needs. The pipeline's controls (drop targets, overflow and resolution marks, **From template**) aren't drawn, as in print.
