import { createFileRoute, redirect } from "@tanstack/react-router";

/** The old Custom Lenses page, `/custom-lenses`, opens it where the Custom Lenses plugin has it now. */
export const Route = createFileRoute("/custom-lenses")({
  beforeLoad: () => {
    throw redirect({ to: "/lenses", replace: true });
  },
});
