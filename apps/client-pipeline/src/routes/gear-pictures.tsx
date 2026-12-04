import { createFileRoute, redirect } from "@tanstack/react-router";

/** The old Gear Pictures page, `/gear-pictures`, opens it where the Gear Photos plugin has it now. */
export const Route = createFileRoute("/gear-pictures")({
  beforeLoad: () => {
    throw redirect({ to: "/gear-photos", replace: true });
  },
});
