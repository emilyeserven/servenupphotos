import { createFileRoute, redirect } from "@tanstack/react-router";
import { tripsPath } from "#utils/trips-path";

/**
 * The old Trip Lines pages under `/trip-lines/`, a day's and a Trip's, open where the Trips plugin
 * has them now, under `/trips/`.
 */
export const Route = createFileRoute("/trip-lines/$")({
  beforeLoad: ({ params, location }) => {
    throw redirect({ href: tripsPath(params._splat ?? "") + location.searchStr, replace: true });
  },
});
