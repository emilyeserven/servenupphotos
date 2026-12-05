import { createFileRoute, redirect } from "@tanstack/react-router";

/** The old Photo Books page, `/photo-books`, opens it where the Photo Books plugin has it now. */
export const Route = createFileRoute("/photo-books/")({
  beforeLoad: () => {
    throw redirect({ to: "/books", replace: true });
  },
});
