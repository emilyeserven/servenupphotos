import { createFileRoute, redirect } from "@tanstack/react-router";
import { isPageOn } from "#utils/plugin-pages";

// The Spotlight page became Albums; an old link goes there, or home while the Albums plugin is off.
export const Route = createFileRoute("/spotlight")({
  beforeLoad: () => {
    // The Albums plugin's page, by a plain path, since the plugin's folder may be deleted.
    const to = isPageOn("/albums") ? "/albums" : "/";
    throw redirect({ to: to as "/", replace: true });
  },
});
