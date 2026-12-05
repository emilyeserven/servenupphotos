import type { StorybookConfig } from "@storybook/react-vite";

/**
 * The portfolio's Storybook: the stories of the portfolio's components, of every plugin's portfolio
 * part, and of the shared components (`shared/` and each plugin's `shared` part), drawn with the
 * portfolio's styles. It builds with the portfolio's own `vite.config.ts` (docs/storybook.md).
 */
const config: StorybookConfig = {
  framework: "@storybook/react-vite",
  core: { disableTelemetry: true },
  // TypeScript 7.0 has no compiler API for Storybook to read props with, so Controls come from
  // react-docgen instead (storybook.js.org/docs/configure/integration/typescript#typescript-7).
  features: { docgenServer: false },
  typescript: { reactDocgen: "react-docgen" },
  stories: [
    { directory: "../src", files: "**/*.stories.tsx", titlePrefix: "Portfolio" },
    {
      directory: "../../../plugins",
      files: "*/portfolio/src/**/*.stories.tsx",
      titlePrefix: "Plugins",
    },
    {
      directory: "../../../plugins",
      files: "*/shared/src/**/*.stories.tsx",
      titlePrefix: "Plugins",
    },
    { directory: "../../../shared", files: "components/**/*.stories.tsx", titlePrefix: "Shared" },
  ],
};

export default config;
