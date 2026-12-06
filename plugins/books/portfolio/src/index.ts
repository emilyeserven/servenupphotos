import { BookOpen } from "lucide-react";
import { publishedBookCount } from "virtual:published-book-count";
import type { PortfolioPluginManifest } from "@servenup/portfolio/src/utils/plugin-manifest";

/**
 * Photo Books: the portfolio's Books page and each book's Book viewer (`src/routes/books/`), and
 * their link in the site menu once a book is on the portfolio (`plugins/books/docs/portfolio-books.md`).
 */
const manifest: PortfolioPluginManifest = {
  id: "books",
  views: [
    {
      to: "/books",
      label: "Books",
      description: "The photo books, leafed through cover to cover, two pages at a time.",
      icon: BookOpen,
      hasContent: publishedBookCount > 0,
    },
  ],
};

export default manifest;
