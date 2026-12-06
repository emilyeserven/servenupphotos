import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRouter, RouterProvider } from "@tanstack/react-router";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { PageError } from "#components/page-error";
import { ThemeProvider } from "#components/theme-provider";
import { routeTree } from "#routeTree.gen";
import { registerAlbumPickers } from "#utils/album-picker-plugins";
import { registerMetaGroups } from "#utils/meta-group-plugins";
import { trackPageViews } from "#utils/page-views";
import { portfolioPlugins } from "#utils/plugins.gen";
import { ScriptDisplayProvider } from "@servenup/shared/components/script-display-provider";
import { pageFade } from "@servenup/shared/utils/page-fade";
import "#styles.css";

const queryClient = new QueryClient();

const router = createRouter({
  routeTree,
  basepath: import.meta.env.BASE_URL,
  context: { queryClient },
  defaultViewTransition: pageFade,
  defaultPreload: "intent",
  // Every page, the root included, fails into the site's own error card; see docs/portfolio-page-errors.md.
  defaultErrorComponent: PageError,
});

registerMetaGroups();
registerAlbumPickers();
trackPageViews(router);

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

const rootElement = document.getElementById("root");
if (!rootElement) throw new Error("Root element #root not found");

createRoot(rootElement).render(
  <StrictMode>
    <ThemeProvider>
      <ScriptDisplayProvider choosable={portfolioPlugins.some((plugin) => plugin.scriptDisplay)}>
        <QueryClientProvider client={queryClient}>
          <RouterProvider router={router} />
        </QueryClientProvider>
      </ScriptDisplayProvider>
    </ThemeProvider>
  </StrictMode>,
);
