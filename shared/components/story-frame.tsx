import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { createContext, type ReactNode, useContext, useEffect, useState } from "react";

/**
 * Where a Storybook story is drawn in the app: `path` is the route pattern the component expects
 * to sit on, such as `/albums/$id`, and `url` the address it starts at, such as `/albums/japan`.
 * Both default to the home page. A story sets it as its `route` parameter.
 */
export interface StoryRoute {
  /** The route pattern the story is drawn on, with `$name` for each param. */
  path?: string;
  /** The address the story starts at, which may carry a search, such as `/gallery?q=tokyo`. */
  url?: string;
}

/** The story being drawn, which every route of the story's router shows. */
const StoryContent = createContext<ReactNode>(null);

/** Draws the story the router is showing. */
function Story() {
  return <>{useContext(StoryContent)}</>;
}

/** A router with one page, at the story's route, that draws the story; any other address does too. */
function storyRouter({ path = "/", url = path }: StoryRoute) {
  const root = createRootRoute({ notFoundComponent: Story });
  const page = createRoute({ getParentRoute: () => root, path, component: Story });
  return createRouter({
    routeTree: root.addChildren([page]),
    history: createMemoryHistory({ initialEntries: [url] }),
  });
}

/**
 * Wraps a Storybook story the way both apps' pages are wrapped: inside a TanStack Router, so links
 * and route hooks work, and with the page's light or dark theme. Each app's `.storybook/preview.tsx`
 * draws every story inside one, with the app's own providers around it.
 */
export function StoryFrame({
  children,
  route = {},
  dark = false,
}: {
  children: ReactNode;
  route?: StoryRoute;
  dark?: boolean;
}) {
  const [router] = useState(() => storyRouter(route));
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
  }, [dark]);
  return (
    <StoryContent.Provider value={children}>
      <RouterProvider router={router} />
    </StoryContent.Provider>
  );
}
