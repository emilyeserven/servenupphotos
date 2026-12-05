---
paths:
  - "apps/client-pipeline/src/components/photo-book/**"
  - "apps/client-pipeline/src/components/caption-templates/**"
  - "apps/client-pipeline/src/utils/photo-book*"
  - "apps/client-pipeline/src/utils/caption*"
  - "shared/components/photo-book/**"
  - "shared/utils/photo-book*"
  - "shared/utils/caption*"
  - "apps/portfolio/src/utils/caption*"
  - "apps/be-pipeline/internal/github/captions*"
  - "plugins/books/**"
  - "docs/photo-book/**"
  - "docs/caption-templates.md"
---

# Photo books and caption templates

Where the Photo Book page's code lives, so a change starts in the right file. What draws a printed page, its cover and its captions, and the book's logic, is shared with the portfolio's [Books page](../../docs/portfolio-books.md): those files are in `shared/utils/` and `shared/components/photo-book/`, imported with `@servenup/shared/`; the editing (drop targets, typing over captions, the tabs) stays in `apps/client-pipeline`. The behavior is in [`docs/photo-book.md`](../../docs/photo-book.md) (one file per tab in `docs/photo-book/`) and [`docs/caption-templates.md`](../../docs/caption-templates.md). A new book setting follows the `add-photo-book-setting` skill.

- `utils/photo-book.ts`: the `PhotoBook` type and its pages, places and layouts; about 70 files import it, so add a field's type here and its logic in a new `lib/photo-book-<topic>.ts` with a test next to it, as `photo-book-lenses.ts` and `photo-book-hidden.ts` are
- `utils/photo-book-order.ts`: units (a page, or two pages linked into a spread), book order and alternates; `photo-book-layouts.ts` the layouts made on the Layouts tab; `photo-book-budget.ts`, `photo-book-dpi.ts`, `photo-book-pdf.ts` and `photo-book-text.ts` their one topic each
- `utils/caption-template.ts`: fills a caption template from a photo's data; `caption-place-form.ts` the place name builder, `caption-styles.ts` `<small>`, `<i>` and `<gap />`, `caption-overflow.ts` whether a caption fits its room
- `components/photo-book/book-editor.tsx`: the six tabs and the `PageLook` every page is drawn with; `use-photo-book.ts` holds the book being edited and saves each change as a change waiting for Commit
- One component per tab: `info-tab.tsx` (each setting is its own `*-field.tsx`), `layouts-tab.tsx`, `pages-tab.tsx` (Photo Pages), `book-tab.tsx` (the preview, the units drawer and the lists under it), `cover-tab.tsx` (the cover, drawn by `book-cover.tsx`; `blurb-pdf.tsx` makes **PDF for Blurb**), `list-tab.tsx`
- A page: `book-page.tsx` draws the printed page, `page-body.tsx` gives the shared `page-layout.tsx` its editable parts (the shared `page-parts.ts`, `page-sheet.tsx`, `text-layout.tsx` and `caption-lines.tsx` are what both apps draw with), `page-slot.tsx` one photo's place, `slot-caption.tsx` its caption, `text-body.tsx` and `custom-body.tsx` text pages and layouts made on the Layouts tab, `generated-body.tsx` generated pages such as the Places Index (`utils/photo-book-generated.ts`, `utils/photo-book-places-index.ts`), `page-controls.tsx` the controls above it, and `page-actions.ts` with `page-types.ts` what a page can change in its book
- `book-captions.ts`: the caption template a book uses and `useCaptionFor`, which every caption is filled in through
- Backend: the Photo Books plugin's Go part, `plugins/books/be-pipeline/`. `photobooks.go` has the `PhotoBook` file type and `validPhotoBook`, which checks every field on save; each newer field's checks are in `photobooks_<topic>.go` with a test. `routes.go` saves a book and the standard layouts (`booklayouts.go`) through `plugin.Data`, `bookpdf/` and `pdf_routes.go` make **Save as PDF** with a headless Chrome, and `spread_routes.go` with `components/photo-book/book-spread-image.tsx` **Save as image** of one spread, and `book-spread-images.tsx` **Save all as images**. The caption template file stays in the host, `internal/github/captions.go`
- Screenshots: `pnpm shot pipeline /photo-books/sample-book/pages` draws the sample book from `scripts/fixtures/shared.mjs` and the committed `books/` data
