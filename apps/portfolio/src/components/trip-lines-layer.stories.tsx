import type { Meta, StoryObj } from "@storybook/react-vite";
import { TripLinesLayer } from "#components/trip-lines-layer";
import { placedPhotos } from "#utils/map-photos";
import { StoryMap } from "@servenup/shared/components/story-map";

const meta = {
  component: TripLinesLayer,
  args: { photos: placedPhotos, show: true, flow: false, hidden: [] },
  decorators: [
    (Story) => (
      <StoryMap zoom={5}>
        <Story />
      </StoryMap>
    ),
  ],
} satisfies Meta<typeof TripLinesLayer>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The photos' days' trip lines on the map. */
export const Default: Story = {};

/** The lines with the light running along them. */
export const Flowing: Story = { args: { flow: true } };
