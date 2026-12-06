import { createFileRoute, redirect } from "@tanstack/react-router";

/** The old Genre Suggestions address, `/genre-suggestions`, opens the Genres plugin's page. */
export const Route = createFileRoute("/genre-suggestions")({
  beforeLoad: () => {
    throw redirect({ to: "/genres/suggestions", replace: true });
  },
});
