import type { QueryClient } from "@tanstack/react-query";
import { createRootRouteWithContext, Outlet } from "@tanstack/react-router";
import { PageHeaderSpotlight } from "#components/header-spotlight";
import { SiteMenu } from "#components/site-menu";
import { BackToTopButton } from "@servenup/shared/components/back-to-top-button";

interface RouterContext {
  queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<RouterContext>()({
  component: () => (
    <main className="min-h-svh bg-background text-foreground">
      <div className="fixed top-4 right-4 z-40 [view-transition-name:site-menu]">
        <SiteMenu />
      </div>
      <PageHeaderSpotlight />
      <Outlet />
      <BackToTopButton />
    </main>
  ),
});
