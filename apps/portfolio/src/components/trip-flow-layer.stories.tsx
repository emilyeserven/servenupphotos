import type { Meta, StoryObj } from "@storybook/react-vite";
import { TripFlowLayer } from "#components/trip-flow-layer";
import { StoryMap } from "@servenup/shared/components/story-map";

const meta = {
  component: TripFlowLayer,
  decorators: [
    (Story) => (
      <StoryMap>
        <Story />
      </StoryMap>
    ),
  ],
} satisfies Meta<typeof TripFlowLayer>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The light that runs along each trip line, on a map. */
export const Default: Story = {};
