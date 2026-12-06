import { createFileRoute, redirect } from "@tanstack/react-router";

/** The Localizations page's address while it was part of Places opens the Localizations plugin's page. */
export const Route = createFileRoute("/places/localizations/")({
  beforeLoad: () => {
    throw redirect({ to: "/localizations", replace: true });
  },
});
