import { createFileRoute, redirect } from "@tanstack/react-router";
import { FIRST_SETTINGS_PAGE } from "#components/settings/pages";

/** `/settings` on its own opens the first page, Connections. */
export const Route = createFileRoute("/settings/")({
  beforeLoad: () => {
    throw redirect({
      to: "/settings/$section",
      params: { section: FIRST_SETTINGS_PAGE },
      replace: true,
    });
  },
});
