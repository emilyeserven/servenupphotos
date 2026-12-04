import { createFileRoute, redirect } from "@tanstack/react-router";

/**
 * The old Shared Likes page, `/shared-likes`, opens it where the Likes plugin has it now, with the
 * same lists and grouping in its search.
 */
export const Route = createFileRoute("/shared-likes")({
  beforeLoad: ({ search }) => {
    throw redirect({ to: "/likes/shared", search, replace: true });
  },
});
