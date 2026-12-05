import type { Preview } from "@storybook/react-vite";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { renderGearInfoSlot } from "#components/gear-info-slots";
import { TooltipProvider } from "#components/ui/tooltip";
import { GearInfoSlotProvider } from "@servenup/shared/components/gear-info-slot";
import { StoryFrame, type StoryRoute } from "@servenup/shared/components/story-frame";
import "#styles.css";

/** The providers the pipeline's `main.tsx` and `__root.tsx` put around every page, with a fresh query cache per story. */
function PipelineProviders({ children }: { children: React.ReactNode }) {
  const [client] = useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: false } } }),
  );
  return (
    <QueryClientProvider client={client}>
      <GearInfoSlotProvider render={renderGearInfoSlot}>
        <TooltipProvider delayDuration={0}>{children}</TooltipProvider>
      </GearInfoSlotProvider>
    </QueryClientProvider>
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
      <PipelineProviders>
        <StoryFrame
          dark={globals.theme === "dark"}
          route={parameters.route as StoryRoute | undefined}
        >
          <Story />
        </StoryFrame>
      </PipelineProviders>
    ),
  ],
};

export default preview;
