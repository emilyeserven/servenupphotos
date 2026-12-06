import { createFileRoute, redirect } from "@tanstack/react-router";

/** The old Location Names address, `/location-names`, opens the Places plugin's Location Names page. */
export const Route = createFileRoute("/location-names")({
  beforeLoad: () => {
    throw redirect({ to: "/places/location-names", replace: true });
  },
});
