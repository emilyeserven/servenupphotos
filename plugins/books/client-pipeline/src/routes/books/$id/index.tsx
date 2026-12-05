import { createFileRoute, redirect } from "@tanstack/react-router";

/** A book on its own opens its Pages tab. */
export const Route = createFileRoute("/books/$id/")({
  beforeLoad: ({ params }) => {
    throw redirect({
      to: "/books/$id/$part",
      params: { id: params.id, part: "pages" },
      replace: true,
    });
  },
});
