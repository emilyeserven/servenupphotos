import type { Preview } from "@storybook/react-vite";

// What the pipeline's and the portfolio's Storybooks (docs/storybook.md) set the same way in their
// `.storybook/preview.tsx`.

/** The Storybook toolbar's light or dark theme, light to start, and the padding around a story. */
export const storyThemeGlobals = {
  globalTypes: {
    theme: {
      description: "Light or dark theme",
      toolbar: { icon: "mirror", items: ["light", "dark"], dynamicTitle: true },
    },
  },
  initialGlobals: { theme: "light" },
  parameters: { layout: "padded" },
} satisfies Preview;
