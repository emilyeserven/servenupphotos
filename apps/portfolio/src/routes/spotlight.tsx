import { createFileRoute, redirect } from "@tanstack/react-router";
import { isPageOn } from "#utils/plugin-pages";

// The Spotlight page became Albums; an old link goes there, or home while the Albums plugin is off.
export const Route = createFileRoute("/spotlight")({
  beforeLoad: () => {
    throw redirect({ to: isPageOn("/albums") ? "/albums" : "/", replace: true });
  },
});
