import type { Preview } from "@storybook/react-vite";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { renderGearInfoSlot } from "#components/gear-info-slots";
import { ThemeProvider } from "#components/theme-provider";
import { GearInfoSlotProvider } from "@servenup/shared/components/gear-info-slot";
import { ScriptDisplayProvider } from "@servenup/shared/components/script-display-provider";
import { StoryFrame, type StoryRoute } from "@servenup/shared/components/story-frame";
import "#styles.css";

/** The providers the portfolio's `main.tsx` and `__root.tsx` put around every page, with a fresh query cache per story. */
function PortfolioProviders({ children }: { children: React.ReactNode }) {
  const [client] = useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: false } } }),
  );
  return (
    <ThemeProvider>
      <ScriptDisplayProvider>
        <QueryClientProvider client={client}>
          <GearInfoSlotProvider render={renderGearInfoSlot}>{children}</GearInfoSlotProvider>
        </QueryClientProvider>
      </ScriptDisplayProvider>
    </ThemeProvider>
  );
}

const preview: Preview = {
  globalTypes: {
    theme: {
      description: "Light or dark theme",
      toolbar: { icon: "mirror", items: ["light", "dark"], dynamicTitle: true },
    },
  },
  initialGlobals: { theme: "light" },
  parameters: { layout: "padded" },
  decorators: [
    (Story, { globals, parameters }) => (
      <StoryFrame
        dark={globals.theme === "dark"}
        route={parameters.route as StoryRoute | undefined}
      >
        <PortfolioProviders>
          <Story />
        </PortfolioProviders>
      </StoryFrame>
    ),
  ],
};

export default preview;
