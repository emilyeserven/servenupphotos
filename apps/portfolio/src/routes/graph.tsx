import { createFileRoute, redirect } from "@tanstack/react-router";

// The Graph page moved to /graphs with the Graph plugin; an old link goes there with its graph and
// filters, so a shared graph still opens.
export const Route = createFileRoute("/graph")({
  beforeLoad: ({ location }) => {
    throw redirect({ to: "/graphs", search: location.search as never, replace: true });
  },
});
