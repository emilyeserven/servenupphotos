import { createFileRoute, redirect } from "@tanstack/react-router";

/**
 * An old link to a photo book or Import Book, `/photo-books/<rest>`, opens the same page where the
 * Photo Books plugin has it now, `/books/<rest>`.
 */
export const Route = createFileRoute("/photo-books/$")({
  beforeLoad: ({ params }) => {
    throw redirect({ href: `/books/${params._splat ?? ""}`, replace: true });
  },
});
