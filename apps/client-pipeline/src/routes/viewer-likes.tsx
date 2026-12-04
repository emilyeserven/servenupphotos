import { createFileRoute, redirect } from "@tanstack/react-router";

/** The old User Likes page, `/viewer-likes`, opens it where the Likes plugin has it now. */
export const Route = createFileRoute("/viewer-likes")({
  beforeLoad: () => {
    throw redirect({ to: "/likes", replace: true });
  },
});
