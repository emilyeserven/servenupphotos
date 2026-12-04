import { createFileRoute } from "@tanstack/react-router";
import { useSettingsPages } from "#components/settings/pages";

export const Route = createFileRoute("/settings/$section")({
  component: SettingsSectionPage,
});

/** One Settings page: the pipeline's own, or a switched-on plugin's. */
function SettingsSectionPage() {
  const { section } = Route.useParams();
  const { pages, pending } = useSettingsPages();
  const page = pages.find((p) => p.slug === section);
  if (page) return page.render();
  return (
    <p className="text-muted-foreground text-sm">
      {pending
        ? "Loading the plugins…"
        : `There's no Settings page called “${section}”. A plugin's page shows while the plugin is switched on under Plugins.`}
    </p>
  );
}
