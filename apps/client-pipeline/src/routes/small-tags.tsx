import { createFileRoute, redirect } from "@tanstack/react-router";

/** The old Small Tags address, `/small-tags`, opens the Tags plugin's Small Tags page. */
export const Route = createFileRoute("/small-tags")({
  beforeLoad: () => {
    throw redirect({ to: "/tags/small-tags", replace: true });
  },
});
