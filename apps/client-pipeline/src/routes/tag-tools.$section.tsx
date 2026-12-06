import { createFileRoute, redirect } from "@tanstack/react-router";

/** An old tag tool address, such as `/tag-tools/bulk-tagging`, opens that tool in the Tags plugin. */
export const Route = createFileRoute("/tag-tools/$section")({
  beforeLoad: ({ params }) => {
    throw redirect({ to: "/tags/tools/$section", params, replace: true });
  },
});
