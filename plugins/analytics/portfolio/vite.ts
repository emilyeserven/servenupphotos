// The Analytics plugin's build step for the portfolio: adds Umami's script tag to the head of
// index.html, so every page the portfolio serves counts visits (plugins/analytics/docs/README.md).
import type { HtmlTagDescriptor, Plugin } from "vite";

/**
 * The id of Umami's script tag, which `trackPageViews` in the portfolio's `page-views.ts` listens
 * on. It must not be `umami`: the browser would name the tag `window.umami`, and Umami's script
 * only sets up its tracker when `window.umami` is empty, so nothing would be counted.
 */
export const SCRIPT_ID = "umami-script";

/**
 * Umami's script tag. `data-domains` keeps it quiet off servenupphotos.net (local dev, previews,
 * `pnpm shot`), and `data-auto-track="false"` leaves page views to `page-views.ts`, which sends
 * one per page instead of one per URL change. The website ID is public by design.
 */
export const UMAMI_TAG: HtmlTagDescriptor = {
  tag: "script",
  attrs: {
    id: SCRIPT_ID,
    defer: true,
    src: "https://cloud.umami.is/script.js",
    "data-website-id": "c3d25b1e-ea94-4b7e-9fff-7402ca22eec7",
    "data-domains": "servenupphotos.net",
    "data-auto-track": "false",
  },
  injectTo: "head",
};

/** Adds Umami's script tag to the portfolio's index.html, and so to every page copied from it. */
export default function analyticsPlugin(): Plugin {
  return {
    name: "analytics",
    transformIndexHtml: () => [UMAMI_TAG],
  };
}
