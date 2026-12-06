import { createFileRoute, redirect } from "@tanstack/react-router";

/** The old Reorganize Genres address, `/reorganize-genres`, opens the Genres plugin's page. */
export const Route = createFileRoute("/reorganize-genres")({
  beforeLoad: () => {
    throw redirect({ to: "/genres/reorganize", replace: true });
  },
});
