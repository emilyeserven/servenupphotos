import type { QueryClient } from "@tanstack/react-query";
import { createRootRouteWithContext, Link, Outlet, redirect } from "@tanstack/react-router";
import type * as React from "react";
import { AlbumPickersSync } from "#components/album-pickers-sync";
import { AppSidebar } from "#components/app-sidebar";
import { CombinedDataSync } from "#components/combined-data-sync";
import { ConfirmDialog } from "#components/confirm-dialog";
import { renderGearInfoSlot } from "#components/gear-info-slots";
import { InFlightBackupKeeper } from "#components/in-flight-backup-keeper";
import { MetaGroupsSync } from "#components/meta-groups-sync";
import { Page } from "#components/page";
import { NavBreadcrumbs } from "#components/sidebar/nav-breadcrumbs";
import type { RouteCrumbs } from "#components/sidebar/route-crumbs";
import { SyncStatus } from "#components/sync-status";
import { Separator } from "#components/ui/separator";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "#components/ui/sidebar";
import { TooltipProvider } from "#components/ui/tooltip";
import { useSidebarStore } from "#stores/sidebar";
import { movedPageTarget } from "#utils/moved-pages";
import { guardPluginPage } from "#utils/plugin-pages";
import { movedPages } from "#utils/plugins.gen";
import { GearInfoSlotProvider } from "@servenup/shared/components/gear-info-slot";

interface RouterContext {
  queryClient: QueryClient;
}

declare module "@tanstack/react-router" {
  interface StaticDataRouteOption {
    /** Lays the page out in a wider column. */
    wide?: boolean;
    /**
     * The breadcrumbs after the sidebar's pages, such as an album's name or a day's Route page.
     */
    crumbs?: RouteCrumbs;
  }
}

export const Route = createRootRouteWithContext<RouterContext>()({
  // A plugin's pages are in the route tree whether it's on or not; this keeps them shut while it's off.
  // An old address of a plugin's page, listed in its package.json's movedPages, opens the page where it is now.
  beforeLoad: ({ location, context }) => {
    const moved = movedPageTarget(location.pathname, location.search, movedPages);
    // The new address is a plugin's page, which the host's typed routes can't name, since the plugin may be deleted.
    if (moved)
      throw redirect({ to: moved.to as never, search: moved.search as never, replace: true });
    return guardPluginPage(location.pathname, context.queryClient);
  },
  component: RootLayout,
  notFoundComponent: NotFound,
});

/** A page that isn't there, or belongs to a plugin switched off in Settings. */
function NotFound() {
  return (
    <Page
      title="Page not found"
      description="There's no page here. If it belongs to a plugin, the plugin may be switched off in Settings."
    >
      <Link to="/settings" className="text-sm underline underline-offset-4">
        Open Settings
      </Link>
    </Page>
  );
}

function RootLayout() {
  const sidebarOpen = useSidebarStore((state) => state.open);
  const setSidebarOpen = useSidebarStore((state) => state.setOpen);

  return (
    // The Gear & settings info pane, shared with the portfolio, draws this app's slots.
    <GearInfoSlotProvider render={renderGearInfoSlot}>
      {/* Every tooltip, like the collapsed sidebar's page names, shares one provider. */}
      <TooltipProvider delayDuration={0}>
        <SidebarProvider
          open={sidebarOpen}
          onOpenChange={setSidebarOpen}
          // Just wide enough for the widest line, "Local control panel" beside its icon, plus a little room.
          style={{ "--sidebar-width": "13rem" } as React.CSSProperties}
        >
          <CombinedDataSync />
          <AlbumPickersSync />
          <MetaGroupsSync />
          <InFlightBackupKeeper />
          <SyncStatus />
          <ConfirmDialog />
          <AppSidebar />
          {/* min-w-0 lets wide content, like a table, scroll inside the page instead of widening it. */}
          <SidebarInset className="min-w-0">
            <header className="flex h-16 shrink-0 items-center gap-2 px-4">
              {/* On a phone the sidebar is a sheet, opened from here; on wider screens it collapses from its own button. */}
              <SidebarTrigger className="-ml-1 md:hidden" title="Open the sidebar" />
              <Separator
                orientation="vertical"
                className="mr-2 data-[orientation=vertical]:h-4 md:hidden"
              />
              <NavBreadcrumbs />
            </header>
            {/* Only the page fades when switching pages; the sidebar and breadcrumbs stay. */}
            <div className="flex-1 [view-transition-name:page]">
              <Outlet />
            </div>
          </SidebarInset>
        </SidebarProvider>
      </TooltipProvider>
    </GearInfoSlotProvider>
  );
}
