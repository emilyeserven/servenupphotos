import type { QueryClient } from "@tanstack/react-query";
import { createRootRouteWithContext, Outlet } from "@tanstack/react-router";
import { renderGearInfoSlot } from "#components/gear-info-slots";
import { PageHeaderSpotlight } from "#components/header-spotlight";
import { SiteMenu } from "#components/site-menu";
import { guardPluginPage } from "#utils/plugin-pages";
import { BackToTopButton } from "@servenup/shared/components/back-to-top-button";
import { GearInfoSlotProvider } from "@servenup/shared/components/gear-info-slot";

interface RouterContext {
  queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<RouterContext>()({
  // A plugin's page is Not found while the plugin is off in the pipeline.
  beforeLoad: ({ location }) => guardPluginPage(location.pathname),
  component: () => (
    // The Gear & settings info pane, shared with the pipeline, draws this site's slots.
    <GearInfoSlotProvider render={renderGearInfoSlot}>
      <main className="min-h-svh bg-background text-foreground">
        <div className="fixed top-4 right-4 z-40 [view-transition-name:site-menu]">
          <SiteMenu />
        </div>
        <PageHeaderSpotlight />
        <Outlet />
        <BackToTopButton />
      </main>
    </GearInfoSlotProvider>
  ),
});
