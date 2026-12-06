import { createFileRoute, redirect } from "@tanstack/react-router";

/** The old Localizations address, `/localizations`, opens the Places plugin's Localizations page. */
export const Route = createFileRoute("/localizations")({
  beforeLoad: () => {
    throw redirect({ to: "/places/localizations", replace: true });
  },
});
