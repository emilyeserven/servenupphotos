import path from "node:path";
import { pathToFileURL } from "node:url";
import type { StorybookConfig } from "@storybook/react-vite";

/**
 * The pipeline's Storybook: the stories of the pipeline's components, of every plugin's
 * client-pipeline part, and of the shared components (`shared/` and each plugin's `shared` part),
 * drawn with the pipeline's styles. It builds with the pipeline's own `vite.config.ts`
 * (docs/storybook.md).
 */
/**
 * The Vite plugin that answers the stories' /api requests from `pnpm shot`'s sample answers. It's
 * loaded by path because scripts/ isn't a package this one can import by name.
 */
async function apiPlugin() {
  const file = path.resolve(import.meta.dirname, "../../../scripts/storybook-api.mjs");
  const { storybookApi } = await import(pathToFileURL(file).href);
  return storybookApi();
}

const config: StorybookConfig = {
  framework: "@storybook/react-vite",
  core: { disableTelemetry: true },
  // TypeScript 7.0 has no compiler API for Storybook to read props with, so Controls come from
  // react-docgen instead (storybook.js.org/docs/configure/integration/typescript#typescript-7).
  features: { docgenServer: false },
  typescript: { reactDocgen: "react-docgen" },
  stories: [
    { directory: "../src", files: "**/*.stories.tsx", titlePrefix: "Pipeline" },
    {
      directory: "../../../plugins",
      files: "*/client-pipeline/src/**/*.stories.tsx",
      titlePrefix: "Plugins",
    },
    {
      directory: "../../../plugins",
      files: "*/shared/src/**/*.stories.tsx",
      titlePrefix: "Plugins",
    },
    { directory: "../../../shared", files: "components/**/*.stories.tsx", titlePrefix: "Shared" },
  ],
  viteFinal: async (vite) => ({ ...vite, plugins: [...(vite.plugins ?? []), await apiPlugin()] }),
};

export default config;
