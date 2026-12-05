import { createFileRoute, redirect } from "@tanstack/react-router";

/** The old Planned Posts page, `/instagram-planned`, opens it where the Instagram plugin has it now. */
export const Route = createFileRoute("/instagram-planned")({
  beforeLoad: () => {
    throw redirect({ to: "/instagram/planned", replace: true });
  },
});
