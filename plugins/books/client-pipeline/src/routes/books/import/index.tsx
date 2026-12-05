import { createFileRoute } from "@tanstack/react-router";
import { ImportBookPage } from "#routes/books/import/-components/ImportBookPage";
import type { RouteCrumbs } from "@servenup/client-pipeline/src/components/sidebar/route-crumbs";

/** Publish › Photo Books › Import Book, with Photo Books linking back to the list. */
const importCrumbs: RouteCrumbs = ({ children }) =>
  children([
    { title: "Publish" },
    { title: "Photo Books", link: { to: "/books" } },
    { title: "Import Book" },
  ]);

export const Route = createFileRoute("/books/import/")({
  component: ImportBookPage,
  staticData: { crumbs: importCrumbs },
});
