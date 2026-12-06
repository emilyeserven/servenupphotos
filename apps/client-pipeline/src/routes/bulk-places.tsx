import { createFileRoute, redirect } from "@tanstack/react-router";

/** The old Bulk Places address, `/bulk-places`, opens the Places plugin's Bulk Places page. */
export const Route = createFileRoute("/bulk-places")({
  beforeLoad: () => {
    throw redirect({ to: "/places/bulk-places", replace: true });
  },
});
