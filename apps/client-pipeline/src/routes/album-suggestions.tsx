import { createFileRoute, redirect } from "@tanstack/react-router";

/** The old Album Suggestions address, `/album-suggestions`, opens the Albums plugin's page. */
export const Route = createFileRoute("/album-suggestions")({
  beforeLoad: () => {
    throw redirect({ to: "/albums/suggestions", replace: true });
  },
});
