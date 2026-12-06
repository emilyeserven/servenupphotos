---
paths:
  - "apps/client-pipeline/src/components/caption-templates/**"
  - "apps/client-pipeline/src/utils/caption*"
  - "shared/utils/caption*"
  - "apps/portfolio/src/utils/caption*"
  - "apps/be-pipeline/internal/github/captions*"
  - "plugins/books/**"
  - "plugins/books/docs/**"
  - "docs/caption-templates.md"
---

# Photo books and caption templates

Where the Photo Book page's code lives, so a change starts in the right file. What draws a printed page, its cover and its captions, and the book's logic, is shared with the portfolio's [Books page](../../plugins/books/docs/portfolio-books.md): those files are the plugin's shared part, `plugins/books/shared/src/` (`utils/`, `components/`, `hooks/`), imported with `@servenup/books-shared/src/`; the portfolio's Books pages are its portfolio part, `plugins/books/portfolio/`; the editing (drop targets, typing over captions, the tabs) is the Photo Books plugin's client part, `plugins/books/client-pipeline/src/`: its pages in `routes/books/`, the editor's parts beside the book's page in `routes/books/$id/-components/`, `-hooks/` and `-utils/`, Import Book's in `routes/books/import/`, and what several pages use in `components/`, `queries/` and `stores/`. The behavior is in [`plugins/books/docs/README.md`](../../plugins/books/docs/README.md) (one file per tab in `plugins/books/docs/`) and [`docs/caption-templates.md`](../../docs/caption-templates.md). A new book setting follows the plugin's `add-photo-book-setting` skill (`plugins/books/.claude/skills/add-photo-book-setting/SKILL.md`).

- `utils/photo-book.ts`: the `PhotoBook` type and its pages, places and layouts; about 70 files import it, so add a field's type here and its logic in a new `lib/photo-book-<topic>.ts` with a test next to it, as `photo-book-lenses.ts` and `photo-book-hidden.ts` are
- `utils/photo-book-order.ts`: units (a page, or two pages linked into a spread), book order and alternates; `photo-book-layouts.ts` the layouts made on the Layouts tab; `photo-book-budget.ts`, `photo-book-dpi.ts`, `photo-book-pdf.ts` and `photo-book-text.ts` their one topic each
- `utils/caption-template.ts`: fills a caption template from a photo's data; `caption-place-form.ts` the place name builder, `caption-styles.ts` `<small>`, `<i>` and `<gap />`, `caption-overflow.ts` whether a caption fits its room
- `routes/books/$id/-components/BookEditor.tsx`: the six tabs and the `PageLook` every page is drawn with; `use-photo-book.ts` holds the book being edited and saves each change as a change waiting for Commit
- One component per tab: `InfoTab.tsx` (each setting is its own `*Field.tsx`), `LayoutsTab.tsx`, `PagesTab.tsx` (Photo Pages), `BookTab.tsx` (the preview, the units drawer and the lists under it), `CoverTab.tsx` (the cover, drawn by the shared `CoverSheet.tsx`; `BlurbPdfButton.tsx` makes **PDF for Blurb**), `ListTab.tsx`
- A page: `BookPage.tsx` draws the printed page, `PageBody.tsx` gives the shared `page-layout.tsx` its editable parts (the shared `page-parts.ts`, `page-sheet.tsx`, `text-layout.tsx` and `caption-lines.tsx` are what both apps draw with), `PhotoSlot.tsx` one photo's place, `SlotCaption.tsx` its caption, `TextBody.tsx` and `custom-body.tsx` text pages and layouts made on the Layouts tab, `generated-body.tsx` generated pages such as the Places Index (`utils/photo-book-generated.ts`, `utils/photo-book-places-index.ts`), `PageControls.tsx` the controls above it, and `page-actions.ts` with `page-types.ts` what a page can change in its book
- `book-captions.ts`: the caption template a book uses and `useCaptionFor`, which every caption is filled in through
- Backend: the Photo Books plugin's Go part, `plugins/books/be-pipeline/`. `photobooks.go` has the `PhotoBook` file type and `validPhotoBook`, which checks every field on save; each newer field's checks are in `photobooks_<topic>.go` with a test. `routes.go` saves a book and the standard layouts (`booklayouts.go`) through `plugin.Data`, `bookpdf/` and `pdf_routes.go` make **Save as PDF** with a headless Chrome, and `spread_routes.go` with `routes/books/$id/-components/SaveSpreadImageButton.tsx` **Save as image** of one spread, and `SaveSpreadImagesButton.tsx` **Save all as images**. The caption template file stays in the host, `internal/github/captions.go`
- Screenshots: `pnpm shot pipeline /books/sample-book/pages` draws the sample book from `scripts/fixtures/shared.mjs` and the committed `books/` data
