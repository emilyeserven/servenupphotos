import type { Meta, StoryObj } from "@storybook/react-vite";
import { PipelineCoordinatesMenu } from "#components/map-coordinates";
import { StoryMap } from "@servenup/shared/components/story-map";

const meta = {
  component: PipelineCoordinatesMenu,
  decorators: [
    (Story) => (
      <StoryMap>
        <Story />
      </StoryMap>
    ),
  ],
} satisfies Meta<typeof PipelineCoordinatesMenu>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The map's menu for copying coordinates; right-click the map to open it. */
export const Default: Story = {};
