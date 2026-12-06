import { PhotoBooksNavItem } from "#components/PhotoBooksNavItem";
import { inBooks } from "#utils/books-by-file";
import type { PluginManifest } from "@servenup/client-pipeline/src/utils/plugin-manifest";

/**
 * Photo Books: the Photo Books list, each book's editor with its Info, Layouts, Photo Pages, Book,
 * Cover and List tabs, and Import Book (`src/routes/books/`), its link in the sidebar's Publish
 * section, and the photo books each photo is in, for the Gallery's Book filter
 * (`plugins/books/docs/README.md`).
 */
const manifest: PluginManifest = {
  id: "books",
  slots: {
    "sidebar.publish": [PhotoBooksNavItem],
  },
  inBooks,
};

export default manifest;
