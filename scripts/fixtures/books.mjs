// Sample answers for the Photo Books plugin's routes (plugins/books/be-pipeline/routes.go).
import { FOLDER, added, pendingSave } from "./shared.mjs";

/** The sample answers for the photo book routes, keyed "METHOD /api/path". */
export function booksFixtures() {
  return {
    "PUT /api/books/sample-book": ({ body }) => ({
      ...pendingSave(),
      path: `${FOLDER}/books/sample-book.json`,
      data: { ...body, id: "sample-book" },
      before: added.photobooks[0].data,
      changed: true,
    }),
    "DELETE /api/books/sample-book": () => ({
      ...pendingSave(),
      path: `${FOLDER}/books/sample-book.json`,
      data: null,
      before: added.photobooks[0].data,
      changed: true,
    }),
    // Save as image: a moment of drawing the spread, then a stand-in answer.
    "POST /api/books/sample-book/spread-image": async () => {
      await new Promise((done) => setTimeout(done, 1000));
      return { status: 200, body: { image: "A screenshot doesn't draw a real image." } };
    },
    // Save all as images: a few seconds of drawing the spreads, then a stand-in answer.
    "POST /api/books/sample-book/spread-images": async () => {
      await new Promise((done) => setTimeout(done, 3000));
      return { status: 200, body: { zip: "A screenshot doesn't draw real images." } };
    },
    "GET /api/books/sample-book/spread-images/progress": {
      running: true,
      step: "drawing",
      done: 2,
      total: 4,
    },
    // Save as PDF: a few seconds of making the PDF, to see its progress, then a stand-in answer.
    "POST /api/books/sample-book/pdf": async () => {
      await new Promise((done) => setTimeout(done, 3000));
      return { status: 200, body: { pdf: "A screenshot doesn't make a real PDF." } };
    },
    "GET /api/books/sample-book/pdf/progress": {
      running: true,
      step: "photos",
      done: 38,
      total: 90,
    },
    "PUT /api/books/layouts/standard": ({ body }) => ({
      ...pendingSave(),
      path: `${FOLDER}/books-layouts/standard.json`,
      data: { ...body, id: "standard" },
      before: added.booklayouts[0].data,
      changed: true,
    }),
  };
}
