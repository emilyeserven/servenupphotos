import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { InstagramCalendar } from "#components/InstagramCalendar";
import { Page } from "@servenup/client-pipeline/src/components/page";
import { QueryResult } from "@servenup/client-pipeline/src/components/query-result";
import { fixedCrumbs } from "@servenup/client-pipeline/src/components/sidebar/route-crumbs";
import { settingsQuery } from "@servenup/client-pipeline/src/queries/settings";

/**
 * The Instagram page's search: which tab is open, left out for the Calendar. Besides `feed`, a
 * plugin's tab, such as `queue`, can be open.
 */
interface InstagramSearch {
  tab?: string;
}

export const Route = createFileRoute("/instagram/")({
  validateSearch: (search: Record<string, unknown>): InstagramSearch =>
    typeof search.tab === "string" && search.tab !== "calendar" ? { tab: search.tab } : {},
  staticData: { crumbs: fixedCrumbs("Publish", "Instagram") },
  component: InstagramPage,
});

/**
 * A calendar of the photos scheduled to post to Instagram, saved as each photo's day in the
 * plugin's own files, and in its own tab the Social Feed preview.
 */
function InstagramPage() {
  const settings = useQuery(settingsQuery);

  return (
    <Page
      wide
      title="Instagram"
      description="Schedule one photo a day to post to Instagram. Each photo's day is saved in the Instagram plugin's own files, waiting for Commit."
    >
      <QueryResult query={settings} pendingLabel="Reading settings…">
        {(data) =>
          data.github.repo && data.github.token.set ? (
            <InstagramCalendar />
          ) : (
            <p className="text-muted-foreground text-sm">
              Set the GitHub repository and token in{" "}
              <Link to="/settings" className="text-foreground underline underline-offset-4">
                Settings
              </Link>{" "}
              first.
            </p>
          )
        }
      </QueryResult>
    </Page>
  );
}
