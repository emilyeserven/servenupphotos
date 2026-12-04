import { createFileRoute, Outlet, useParams } from "@tanstack/react-router";
import { Page } from "#components/page";
import { SectionNav } from "#components/section-nav";
import { useSettingsPages } from "#components/settings/pages";

export const Route = createFileRoute("/settings")({
  component: SettingsLayout,
  staticData: { wide: true },
});

/**
 * Settings: the pipeline's connections, its plugins and each plugin's own settings, one page each,
 * picked from a side navigation as on Update Data.
 */
function SettingsLayout() {
  const { pages } = useSettingsPages();
  const current = useParams({ strict: false, select: (params) => params.section });
  return (
    <Page
      wide
      title="Settings"
      description="Connections the pipeline will use, its plugins, and each plugin's own settings. Secrets are stored on the backend and can be replaced, but never read back."
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:gap-6">
        <SectionNav name="Settings" sections={pages} to="/settings/$section" current={current} />
        <div className="flex min-w-0 max-w-3xl flex-1 flex-col gap-6">
          <Outlet />
        </div>
      </div>
    </Page>
  );
}
