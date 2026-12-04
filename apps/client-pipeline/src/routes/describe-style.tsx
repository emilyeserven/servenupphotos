import { createFileRoute, redirect } from "@tanstack/react-router";

/** The old Describe my style page, `/describe-style`, opens it where it is now, under Prompts. */
export const Route = createFileRoute("/describe-style")({
  beforeLoad: ({ search }) => {
    throw redirect({ to: "/prompts/describe-style", search, replace: true });
  },
});
