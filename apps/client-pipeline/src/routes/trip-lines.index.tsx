import { createFileRoute, redirect } from "@tanstack/react-router";

/** The old Trip Lines page, `/trip-lines`, opens it where the Trips plugin has it now, `/trips`. */
export const Route = createFileRoute("/trip-lines/")({
  beforeLoad: ({ location }) => {
    throw redirect({ href: `/trips${location.searchStr}`, replace: true });
  },
});
